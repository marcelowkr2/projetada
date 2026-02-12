package com.industry.inventory.service;

import com.industry.inventory.dto.*;
import com.industry.inventory.model.*;
import com.industry.inventory.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;
import java.util.stream.Collectors;

@Service
public class ProductService {
    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private RawMaterialRepository rawMaterialRepository;

    public List<Product> findAll() {
        return productRepository.findAll();
    }

    public Product findById(Long id) {
        return productRepository.findById(id).orElseThrow(() -> new RuntimeException("Product not found"));
    }

    @Transactional
    public Product save(ProductDTO productDTO) {
        Product product = new Product();
        product.setCode(productDTO.getCode());
        product.setName(productDTO.getName());
        product.setPrice(productDTO.getPrice());
        
        if (productDTO.getCompositions() != null) {
            List<ProductComposition> compositions = productDTO.getCompositions().stream().map(dto -> {
                ProductComposition comp = new ProductComposition();
                RawMaterial rm = rawMaterialRepository.findById(dto.getRawMaterialId())
                        .orElseThrow(() -> new RuntimeException("Raw Material not found: " + dto.getRawMaterialId()));
                comp.setProduct(product);
                comp.setRawMaterial(rm);
                comp.setQuantityNeeded(dto.getQuantityNeeded());
                return comp;
            }).collect(Collectors.toList());
            product.setCompositions(compositions);
        }
        
        return productRepository.save(product);
    }

    @Transactional
    public Product update(Long id, ProductDTO productDTO) {
        Product existing = findById(id);
        existing.setCode(productDTO.getCode());
        existing.setName(productDTO.getName());
        existing.setPrice(productDTO.getPrice());
        
        existing.getCompositions().clear();
        if (productDTO.getCompositions() != null) {
            List<ProductComposition> compositions = productDTO.getCompositions().stream().map(dto -> {
                ProductComposition comp = new ProductComposition();
                RawMaterial rm = rawMaterialRepository.findById(dto.getRawMaterialId())
                        .orElseThrow(() -> new RuntimeException("Raw Material not found: " + dto.getRawMaterialId()));
                comp.setProduct(existing);
                comp.setRawMaterial(rm);
                comp.setQuantityNeeded(dto.getQuantityNeeded());
                return comp;
            }).collect(Collectors.toList());
            existing.getCompositions().addAll(compositions);
        }
        
        return productRepository.save(existing);
    }

    public void delete(Long id) {
        productRepository.deleteById(id);
    }

    public ProductionReportDTO getProductionSuggestion() {
        List<Product> products = productRepository.findAllOrderByPriceDesc();
        List<RawMaterial> rawMaterials = rawMaterialRepository.findAll();
        
        // Map to track available stock during simulation
        Map<Long, Double> availableStock = rawMaterials.stream()
                .collect(Collectors.toMap(RawMaterial::getId, RawMaterial::getStockQuantity));
        
        List<ProductionSuggestionDTO> suggestions = new ArrayList<>();
        double grandTotalValue = 0.0;

        for (Product product : products) {
            if (product.getCompositions() == null || product.getCompositions().isEmpty()) {
                continue;
            }

            int possibleQuantity = Integer.MAX_VALUE;
            
            // Check how many we can produce based on each raw material
            for (ProductComposition comp : product.getCompositions()) {
                double stock = availableStock.getOrDefault(comp.getRawMaterial().getId(), 0.0);
                int canProduce = (int) (stock / comp.getQuantityNeeded());
                possibleQuantity = Math.min(possibleQuantity, canProduce);
            }

            if (possibleQuantity > 0) {
                // Update simulated stock
                for (ProductComposition comp : product.getCompositions()) {
                    double currentStock = availableStock.get(comp.getRawMaterial().getId());
                    availableStock.put(comp.getRawMaterial().getId(), currentStock - (possibleQuantity * comp.getQuantityNeeded()));
                }

                double totalPrice = possibleQuantity * product.getPrice();
                suggestions.add(new ProductionSuggestionDTO(
                        product.getCode(),
                        product.getName(),
                        possibleQuantity,
                        product.getPrice(),
                        totalPrice
                ));
                grandTotalValue += totalPrice;
            }
        }

        return new ProductionReportDTO(suggestions, grandTotalValue);
    }
}
