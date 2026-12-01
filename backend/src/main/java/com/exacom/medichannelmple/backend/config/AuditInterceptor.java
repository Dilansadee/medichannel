package com.exacom.medichannelmple.backend.config;

import com.exacom.medichannelmple.backend.service.AuditService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.servlet.HandlerInterceptor;

/** Records every successful change (POST/PUT/PATCH/DELETE) and every login attempt. Only the path is stored, never the body. */
@Component
public class AuditInterceptor implements HandlerInterceptor {

    private final AuditService audit;

    public AuditInterceptor(AuditService audit) {
        this.audit = audit;
    }

    @Override
    public void afterCompletion(HttpServletRequest request, HttpServletResponse response,
                                Object handler, Exception ex) {
        String method = request.getMethod();
        if (method.equals("GET") || method.equals("HEAD") || method.equals("OPTIONS")) {
            return;
        }

        String path = request.getRequestURI();
        int status = response.getStatus();
        boolean login = path.equals("/api/auth/login");

        String action;
        if (login) {
            action = status < 400 ? "LOGIN_SUCCESS" : "LOGIN_FAILED";
        } else if (status < 400) {
            action = method + " " + path;
        } else {
            return;
        }

        audit.record(currentUserId(), action, "HTTP " + status, clientIp(request));
    }

    private Long currentUserId() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated()) return null;
        try {
            return Long.valueOf(auth.getName());
        } catch (NumberFormatException e) {
            return null; // anonymous
        }
    }

    private String clientIp(HttpServletRequest request) {
        String forwarded = request.getHeader("X-Forwarded-For");
        if (forwarded != null && !forwarded.isBlank()) {
            return forwarded.split(",")[0].trim();
        }
        return request.getRemoteAddr();
    }
}