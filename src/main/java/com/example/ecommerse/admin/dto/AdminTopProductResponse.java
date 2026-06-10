package com.example.ecommerse.admin.dto;

import java.math.BigDecimal;

public record AdminTopProductResponse(
        Long productId,
        String productName,
        Integer totalQuantity,
        BigDecimal totalRevenue) {
}
