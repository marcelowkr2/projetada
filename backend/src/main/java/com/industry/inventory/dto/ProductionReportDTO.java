package com.industry.inventory.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.util.List;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class ProductionReportDTO {
    private List<ProductionSuggestionDTO> suggestions;
    private Double grandTotalValue;
}
