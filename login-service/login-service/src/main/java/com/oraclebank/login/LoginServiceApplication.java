package com.oraclebank.login;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.ConfigurableApplicationContext;

@SpringBootApplication
public class LoginServiceApplication {

    public static void main(String[] args) {
        ConfigurableApplicationContext ctx = SpringApplication.run(LoginServiceApplication.class, args);
        System.out.println("Beans loaded: ");
        for (String name : ctx.getBeanDefinitionNames()) {
            System.out.println(name);
        }
    }
}

