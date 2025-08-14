package com.example.demo.controller;

import com.example.demo.entity.PayeeInfo;
import com.example.demo.service.PayeeInfoService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.*;

@Controller
public class PayeeFormController {

    @Autowired
    private PayeeInfoService payeeService;

    // GET: Show the HTML form
    @GetMapping("/payee-form")
    public String showPayeeForm(Model model) {
        model.addAttribute("payee", new PayeeInfo());
        return "payee-form";  // maps to resources/templates/payee-form.html
    }

    // POST: Handle HTML form submission
    @PostMapping("/save-payee")
    public String savePayee(@ModelAttribute PayeeInfo payee) {
        payeeService.savePayee(payee);
        return "redirect:/payee-form?success"; // redirect to form with success message
    }
}
