package com.exacom.medichannelmple.backend.repository;

import com.exacom.medichannelmple.backend.entity.Notice;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface NoticeRepository extends JpaRepository<Notice, Long> {

    List<Notice> findByPublishedTrueOrderByCreatedAtDesc();

    List<Notice> findAllByOrderByCreatedAtDesc();
}