package com.expensetracker.service;

import com.expensetracker.model.Transaction;
import com.expensetracker.model.User;
import com.expensetracker.repository.TransactionRepository;
import com.expensetracker.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.NoSuchElementException;

@Service
@Transactional
public class TransactionService {

    private final TransactionRepository transactionRepository;
    private final UserRepository userRepository;

    public TransactionService(
            TransactionRepository transactionRepository,
            UserRepository userRepository) {

        this.transactionRepository = transactionRepository;
        this.userRepository = userRepository;
    }

    private User getUser(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new NoSuchElementException("User not found"));
    }

    public record TransactionView(
            Long id,
            BigDecimal amount,
            Transaction.Type type,
            String category,
            String description,
            LocalDate transactionDate) {
    }

    private TransactionView toView(Transaction transaction) {
        return new TransactionView(
                transaction.getId(),
                transaction.getAmount(),
                transaction.getType(),
                transaction.getCategory(),
                transaction.getDescription(),
                transaction.getTransactionDate()
        );
    }

    private void validate(
            BigDecimal amount,
            Transaction.Type type,
            String category,
            String description,
            LocalDate date) {

        if (amount == null ||
                amount.signum() <= 0 ||
                amount.scale() > 2 ||
                amount.compareTo(
                        new BigDecimal("9999999999999.99")) > 0 ||
                type == null ||
                category == null ||
                category.isBlank() ||
                category.length() > 100 ||
                date == null ||
                (description != null &&
                        description.length() > 255)) {

            throw new IllegalArgumentException(
                    "Invalid transaction details");
        }
    }

    @Transactional(readOnly = true)
    public List<TransactionView> getTransactions(String email) {

        User user = getUser(email);

        return transactionRepository
                .findByUserIdOrderByTransactionDateDesc(user.getId())
                .stream()
                .map(this::toView)
                .toList();
    }

    public TransactionView addTransaction(
            String email,
            BigDecimal amount,
            Transaction.Type type,
            String category,
            String description,
            LocalDate date) {

        validate(amount, type, category, description, date);

        User user = getUser(email);

        Transaction transaction = new Transaction();

        transaction.setAmount(amount);
        transaction.setType(type);
        transaction.setCategory(category.trim());
        transaction.setDescription(description);
        transaction.setTransactionDate(date);
        transaction.setUser(user);

        return toView(transactionRepository.save(transaction));
    }

    public TransactionView updateTransaction(
            String email,
            Long id,
            BigDecimal amount,
            Transaction.Type type,
            String category,
            String description,
            LocalDate date) {

        validate(amount, type, category, description, date);

        User user = getUser(email);

        Transaction transaction = transactionRepository
                .findByIdAndUserId(id, user.getId())
                .orElseThrow(() ->
                        new NoSuchElementException(
                                "Transaction not found"));

        transaction.setAmount(amount);
        transaction.setType(type);
        transaction.setCategory(category.trim());
        transaction.setDescription(description);
        transaction.setTransactionDate(date);

        return toView(transactionRepository.save(transaction));
    }

    public void deleteTransaction(String email, Long id) {

        User user = getUser(email);

        Transaction transaction = transactionRepository
                .findByIdAndUserId(id, user.getId())
                .orElseThrow(() ->
                        new NoSuchElementException(
                                "Transaction not found"));

        transactionRepository.delete(transaction);
    }
}