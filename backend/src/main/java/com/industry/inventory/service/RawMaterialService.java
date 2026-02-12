package com.industry.inventory.service;

import com.industry.inventory.model.RawMaterial;
import com.industry.inventory.repository.RawMaterialRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class RawMaterialService {
    @Autowired
    private RawMaterialRepository repository;

    public List<RawMaterial> findAll() {
        return repository.findAll();
    }

    public RawMaterial findById(Long id) {
        return repository.findById(id).orElseThrow(() -> new RuntimeException("Raw Material not found"));
    }

    public RawMaterial save(RawMaterial rawMaterial) {
        return repository.save(rawMaterial);
    }

    public RawMaterial update(Long id, RawMaterial rawMaterial) {
        RawMaterial existing = findById(id);
        existing.setCode(rawMaterial.getCode());
        existing.setName(rawMaterial.getName());
        existing.setStockQuantity(rawMaterial.getStockQuantity());
        return repository.save(existing);
    }

    public void delete(Long id) {
        repository.deleteById(id);
    }
}
