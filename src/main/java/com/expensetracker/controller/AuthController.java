package com.expensetracker.controller;

import com.expensetracker.service.UserService;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.*;
import org.springframework.security.web.csrf.CsrfToken;

import java.nio.charset.StandardCharsets;
import java.util.Map;

@Controller
public class AuthController {

    private final UserService userService;

    public AuthController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping("/login")
    public String loginPage() {
        return "forward:/login.html";
    }

    @GetMapping(value = "/register", params = "!csrf")
    public String registrationPage() {
        return "redirect:/register.html";
    }

    @GetMapping(value = "/register", params = "csrf")
    @ResponseBody
    public Map<String, String> csrf(CsrfToken token) {

        return Map.of(
                "parameterName", token.getParameterName(),
                "token", token.getToken()
        );
    }

    @PostMapping("/register")
    public String register(
            @RequestParam("name") String name,
            @RequestParam("email") String email,
            @RequestParam("password") String password) {

        name = name.trim();
        email = email.trim();

        if (name.isBlank() ||
                name.length() > 100 ||
                email.length() > 254 ||
                !email.matches("^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$") ||
                password.length() < 8 ||
                password.getBytes(StandardCharsets.UTF_8).length > 72) {

            return "redirect:/register.html?error=invalid";
        }

        try {

            userService.register(name, email, password);

            return "redirect:/login?registered";

        } catch (IllegalArgumentException e) {

            return "redirect:/register.html?error=duplicate";
        }
    }
}