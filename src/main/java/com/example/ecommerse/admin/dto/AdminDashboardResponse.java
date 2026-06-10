package com.example.ecommerse.admin.dto;

import java.math.BigDecimal;
import java.util.List;

public record AdminDashboardResponse(
        Long totalOrders,
        BigDecimal totalRevenue,
        BigDecimal averageOrderValue,
        List<AdminTopProductResponse> topProducts) {
}
