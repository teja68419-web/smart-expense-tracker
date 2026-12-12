package com.expensetracker.service;

import com.expensetracker.model.Budget;
import com.expensetracker.model.User;
import com.expensetracker.model.Transaction;
import com.expensetracker.repository.BudgetRepository;
import com.expensetracker.repository.UserRepository;
import com.expensetracker.repository.TransactionRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.NoSuchElementException;

@Service
@Transactional
public class BudgetService {

    private final BudgetRepository budgetRepository;
    private final UserRepository userRepository;
    private final TransactionRepository transactionRepository;

    public BudgetService(
            BudgetRepository budgetRepository,
            UserRepository userRepository,
            TransactionRepository transactionRepository) {

        this.budgetRepository = budgetRepository;
        this.userRepository = userRepository;
        this.transactionRepository = transactionRepository;
    }

    public record BudgetView(
            BigDecimal budget,
            BigDecimal spent,
            BigDecimal remaining,
            BigDecimal percentage,
            String status) {
    }

    private User getUser(String email) {

        return userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new NoSuchElementException("User not found"));
    }

    private void validateMonth(int month, int year) {

        if (month < 1 || month > 12 ||
                year < 1900 || year > 9999) {

            throw new IllegalArgumentException(
                    "Invalid month or year");
        }
    }

    public BudgetView setBudget(
            String email,
            BigDecimal amount,
            int month,
            int year) {

        validateMonth(month, year);

        if (amount == null ||
                amount.signum() <= 0 ||
                amount.scale() > 2 ||
                amount.compareTo(
                        new BigDecimal("9999999999999.99")) > 0) {

            throw new IllegalArgumentException(
                    "Invalid budget amount");
        }

        User user = getUser(email);

        Budget budget = budgetRepository
                .findByUserIdAndMonthAndYear(
                        user.getId(), month, year)
                .orElseGet(Budget::new);

        budget.setAmount(amount);
        budget.setMonth(month);
        budget.setYear(year);
        budget.setUser(user);

        budgetRepository.save(budget);

        return getBudget(email, month, year);
    }

    @Transactional(readOnly = true)
    public BudgetView getBudget(
            String email, int month, int year) {

        validateMonth(month, year);

        User user = getUser(email);

        BigDecimal budget = budgetRepository
                .findByUserIdAndMonthAndYear(
                        user.getId(), month, year)
                .map(Budget::getAmount)
                .orElse(BigDecimal.ZERO);

        BigDecimal spent = transactionRepository
                .findByUserIdOrderByTransactionDateDesc(
                        user.getId())
                .stream()
                .filter(transaction ->
                        transaction.getType() ==
                                Transaction.Type.EXPENSE)
                .filter(transaction ->
                        transaction.getTransactionDate()
                                .getMonthValue() == month &&
                                transaction.getTransactionDate()
                                        .getYear() == year)
                .map(Transaction::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal remaining = budget.subtract(spent);

        BigDecimal percentage = BigDecimal.ZERO;

        String status = "NOT_SET";

        if (budget.signum() > 0) {

            percentage = spent
                    .multiply(BigDecimal.valueOf(100))
                    .divide(budget, 2, RoundingMode.HALF_UP);

            if (spent.compareTo(budget) > 0) {

                status = "EXCEEDED";

            } else if (spent.compareTo(budget) == 0) {

                status = "REACHED";

            } else if (spent.compareTo(
                    budget.multiply(
                            new BigDecimal("0.80"))) >= 0) {

                status = "WARNING";

            } else {

                status = "SAFE";
            }
        }

        return new BudgetView(
                budget,
                spent,
                budget.signum() == 0
                        ? BigDecimal.ZERO : remaining,
                percentage,
                status);
    }
}