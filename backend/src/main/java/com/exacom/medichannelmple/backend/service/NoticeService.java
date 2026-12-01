package com.exacom.medichannelmple.backend.service;

import com.exacom.medichannelmple.backend.dto.MoreDtos.NoticeRequest;
import com.exacom.medichannelmple.backend.dto.MoreDtos.NoticeResponse;
import com.exacom.medichannelmple.backend.entity.Notice;
import com.exacom.medichannelmple.backend.repository.NoticeRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class NoticeService {

    private final NoticeRepository repository;

    public NoticeService(NoticeRepository repository) {
        this.repository = repository;
    }

    public List<NoticeResponse> published() {
        return repository.findByPublishedTrueOrderByCreatedAtDesc().stream().map(this::toResponse).toList();
    }

    public List<NoticeResponse> all() {
        return repository.findAllByOrderByCreatedAtDesc().stream().map(this::toResponse).toList();
    }

    @Transactional
    public NoticeResponse create(Long userId, NoticeRequest r) {
        Notice n = new Notice();
        n.setTitle(r.title().trim());
        n.setBody(r.body().trim());
        n.setCreatedBy(userId);
        return toResponse(repository.save(n));
    }

    @Transactional
    public void setPublished(Long id, boolean value) {
        Notice n = repository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Notice not found"));
        n.setPublished(value);
    }

    private NoticeResponse toResponse(Notice n) {
        return new NoticeResponse(n.getId(), n.getTitle(), n.getBody(), n.isPublished(), n.getCreatedAt());
    }
}