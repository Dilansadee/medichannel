package com.exacom.medichannelmple.backend.service;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.ZoneId;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/** Dashboards and reports. Aggregates are calculated by the database. */
@Service
public class ReportService {

    private static final ZoneId ZONE = ZoneId.of("Asia/Colombo");

    private final JdbcTemplate jdbc;

    public ReportService(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    public Map<String, Object> managerDashboard() {
        LocalDate today = LocalDate.now(ZONE);
        String sql = """
                select
                  (select count(*) from patients) as "patients",
                  (select count(*) from doctors where active) as "doctors",
                  (select count(*) from sessions where session_date = ? and status <> 'CANCELLED') as "sessionsToday",
                  (select count(*) from appointments a join sessions s on s.id = a.session_id
                     where s.session_date = ? and a.status <> 'CANCELLED') as "appointmentsToday",
                  (select count(*) from sessions where session_date >= ?
                     and status in ('SCHEDULED', 'OPEN', 'IN_PROGRESS')) as "upcomingSessions",
                  (select coalesce(sum(s.fee), 0) from appointments a join sessions s on s.id = a.session_id
                     where a.payment_status = 'PAID' and s.session_date = ?) as "revenueToday",
                  (select count(*) from feedback where status = 'PENDING') as "pendingFeedback"
                """;
        Map<String, Object> result = new LinkedHashMap<>(jdbc.queryForMap(sql, today, today, today, today));
        result.put("appointmentsByStatus", jdbc.queryForList(
                "select status as \"status\", count(*) as \"count\" from appointments group by status order by status"));
        return result;
    }

    public List<Map<String, Object>> revenue(LocalDate from, LocalDate to) {
        String sql = """
                select to_char(s.session_date, 'YYYY-MM-DD') as "date",
                       count(*) as "payments",
                       coalesce(sum(s.fee), 0) as "revenue"
                from appointments a
                join sessions s on s.id = a.session_id
                where a.payment_status = 'PAID' and s.session_date between ? and ?
                group by s.session_date
                order by s.session_date
                """;
        return jdbc.queryForList(sql, from, to);
    }

    public List<Map<String, Object>> doctorReport() {
        String sql = """
                select d.id as "doctorId", d.full_name as "doctorName",
                       count(distinct s.id) as "sessions",
                       count(a.id) filter (where a.status <> 'CANCELLED') as "appointments",
                       count(a.id) filter (where a.status = 'COMPLETED') as "completed",
                       count(a.id) filter (where a.status = 'NO_SHOW') as "noShows",
                       coalesce(sum(s.fee) filter (where a.payment_status = 'PAID'), 0) as "revenue"
                from doctors d
                left join sessions s on s.doctor_id = d.id and s.status <> 'CANCELLED'
                left join appointments a on a.session_id = s.id
                group by d.id, d.full_name
                order by d.full_name
                """;
        return jdbc.queryForList(sql);
    }

    public Map<String, Object> patientSummary(Long userId) {
        String sql = """
                select
                  count(*) filter (where a.status in ('BOOKED', 'ARRIVED') and s.session_date >= ?) as "upcoming",
                  count(*) filter (where a.status = 'COMPLETED') as "completed",
                  count(*) filter (where a.status = 'CANCELLED') as "cancelled"
                from appointments a
                join sessions s on s.id = a.session_id
                join patients p on p.id = a.patient_id
                where p.user_id = ?
                """;
        Map<String, Object> result = new LinkedHashMap<>(jdbc.queryForMap(sql, LocalDate.now(ZONE), userId));
        Long unread = jdbc.queryForObject(
                "select count(*) from notifications where user_id = ? and not is_read", Long.class, userId);
        result.put("unreadNotifications", unread);
        return result;
    }

    public Map<String, Object> doctorSummary(Long userId) {
        String sql = """
                select
                  (select count(*) from sessions s join doctors d on d.id = s.doctor_id
                     where d.user_id = ? and s.session_date = ? and s.status <> 'CANCELLED') as "sessionsToday",
                  (select count(*) from appointments a join sessions s on s.id = a.session_id
                     join doctors d on d.id = s.doctor_id
                     where d.user_id = ? and a.status = 'COMPLETED') as "patientsServed",
                  (select coalesce(round(avg(f.rating), 2), 0) from feedback f join doctors d on d.id = f.doctor_id
                     where d.user_id = ? and f.status = 'APPROVED') as "averageRating"
                """;
        return new LinkedHashMap<>(jdbc.queryForMap(sql, userId, LocalDate.now(ZONE), userId, userId));
    }
}