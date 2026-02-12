package com.industry.inventory.dto;

import lombok.Data;
import java.util.List;

@Data
public class ProductDTO {
    private Long id;
    private String code;
    private String name;
    private Double price;
    private List<CompositionDTO> compositions;
}
