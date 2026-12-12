package com.expensetracker.controller;

import com.expensetracker.model.Transaction;
import com.expensetracker.service.TransactionService;
import com.expensetracker.service.TransactionService.TransactionView;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.security.Principal;
import java.util.List;
import java.util.Map;
import java.util.NoSuchElementException;

@RestController
@RequestMapping("/api/transactions")
public class TransactionController {

    private final TransactionService transactionService;

    public TransactionController(
            TransactionService transactionService) {
        this.transactionService = transactionService;
    }

    public record TransactionRequest(
            BigDecimal amount,
            Transaction.Type type,
            String category,
            String description,
            LocalDate transactionDate) {
    }

    @GetMapping
    public List<TransactionView> getTransactions(
            Principal principal) {

        return transactionService.getTransactions(
                principal.getName());
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public TransactionView addTransaction(
            @RequestBody TransactionRequest request,
            Principal principal) {

        return transactionService.addTransaction(
                principal.getName(),
                request.amount(),
                request.type(),
                request.category(),
                request.description(),
                request.transactionDate());
    }

    @PutMapping("/{id}")
    public TransactionView updateTransaction(
            @PathVariable Long id,
            @RequestBody TransactionRequest request,
            Principal principal) {

        return transactionService.updateTransaction(
                principal.getName(),
                id,
                request.amount(),
                request.type(),
                request.category(),
                request.description(),
                request.transactionDate());
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteTransaction(
            @PathVariable Long id,
            Principal principal) {

        transactionService.deleteTransaction(
                principal.getName(), id);
    }

    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<Map<String, String>> handleInvalidInput(
            IllegalArgumentException e) {

        return ResponseEntity.badRequest()
                .body(Map.of("message", "Invalid transaction details"));
    }

    @ExceptionHandler(NoSuchElementException.class)
    public ResponseEntity<Map<String, String>> handleNotFound(
            NoSuchElementException e) {

        return ResponseEntity.status(HttpStatus.NOT_FOUND)
                .body(Map.of("message", "Resource not found"));
    }
}