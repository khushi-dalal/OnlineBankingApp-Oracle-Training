package com.example.demo;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.openfeign.EnableFeignClients;

@SpringBootApplication
@EnableFeignClients(basePackages = "com.example.demo.client")
public class PayeeServiceApplication {

    public static void main(String[] args) {
        SpringApplication.run(PayeeServiceApplication.class, args);
        System.out.println("Payee Service Started...");
    }
}
