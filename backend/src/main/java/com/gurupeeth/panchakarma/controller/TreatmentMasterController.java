package com.gurupeeth.panchakarma.controller;

import com.gurupeeth.panchakarma.entity.TreatmentMaster;
import com.gurupeeth.panchakarma.service.TreatmentMasterService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/treatments")
@RequiredArgsConstructor
public class TreatmentMasterController {

    private final TreatmentMasterService treatmentMasterService;

    @GetMapping
    public List<TreatmentMaster> getAll(@RequestParam(required = false, defaultValue = "false") boolean activeOnly) {
        return activeOnly ? treatmentMasterService.findActive() : treatmentMasterService.findAll();
    }

    @GetMapping("/{id}")
    public TreatmentMaster getById(@PathVariable Long id) {
        return treatmentMasterService.findById(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public TreatmentMaster create(@Valid @RequestBody TreatmentMaster treatment) {
        return treatmentMasterService.create(treatment);
    }

    @PutMapping("/{id}")
    public TreatmentMaster update(@PathVariable Long id, @Valid @RequestBody TreatmentMaster treatment) {
        return treatmentMasterService.update(id, treatment);
    
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        treatmentMasterService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
