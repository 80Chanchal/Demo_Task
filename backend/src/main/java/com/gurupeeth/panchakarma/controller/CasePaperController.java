package com.gurupeeth.panchakarma.controller;

import com.gurupeeth.panchakarma.dto.CasePaperRequest;
import com.gurupeeth.panchakarma.entity.CasePaper;
import com.gurupeeth.panchakarma.service.CasePaperService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/case-papers")
@RequiredArgsConstructor
public class CasePaperController {

    private final CasePaperService casePaperService;

    @GetMapping
    public List<CasePaper> getAll(@RequestParam(required = false) Long patientId) {
        if (patientId != null) {
            return casePaperService.findByPatient(patientId);
        }
        return casePaperService.findAll();
    }

    @GetMapping("/{id}")
    public CasePaper getById(@PathVariable Long id) {
        return casePaperService.findById(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public CasePaper create(@Valid @RequestBody CasePaperRequest request) {
        return casePaperService.create(request);
    }

    @PutMapping("/{id}")
    public CasePaper update(@PathVariable Long id, @Valid @RequestBody CasePaperRequest request) {
        return casePaperService.update(id, request);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        casePaperService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
