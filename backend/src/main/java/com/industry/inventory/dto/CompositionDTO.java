package com.industry.inventory.dto;

import lombok.Data;

@Data
public class CompositionDTO {
    private Long rawMaterialId;
    private String rawMaterialName;
    private Double quantityNeeded;
}
