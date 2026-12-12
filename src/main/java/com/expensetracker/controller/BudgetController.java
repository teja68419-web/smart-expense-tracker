package com.expensetracker.controller;

import com.expensetracker.service.BudgetService;
import com.expensetracker.service.BudgetService.BudgetView;

import org.springframework.web.bind.annotation.*;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

import java.math.BigDecimal;
import java.security.Principal;
import java.util.Map;
import java.util.NoSuchElementException;

@RestController
@RequestMapping("/api/budgets")
public class BudgetController {

    private final BudgetService budgetService;

    public BudgetController(BudgetService budgetService) {
        this.budgetService = budgetService;
    }

    public record BudgetRequest(
            BigDecimal amount,
            int month,
            int year) {
    }

    @GetMapping
    public BudgetView getBudget(
            @RequestParam("month") int month,
            @RequestParam("year") int year,
            Principal principal) {

        return budgetService.getBudget(
                principal.getName(), month, year);
    }

    @PostMapping
    public BudgetView setBudget(
            @RequestBody BudgetRequest request,
            Principal principal) {

        return budgetService.setBudget(
                principal.getName(),
                request.amount(),
                request.month(),
                request.year());
    }

    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<Map<String, String>> handleInvalidInput(
            IllegalArgumentException e) {

        return ResponseEntity.badRequest()
                .body(Map.of("message", e.getMessage()));
    }

    @ExceptionHandler(NoSuchElementException.class)
    public ResponseEntity<Map<String, String>> handleNotFound(
            NoSuchElementException e) {

        return ResponseEntity.status(HttpStatus.NOT_FOUND)
                .body(Map.of("message", "User not found"));
    }
}