package com.example.demo.client;

import com.example.demo.dto.CustomerDTO;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.*;

@FeignClient(name = "customer-service")  // Same as customer microservice's application name
public interface CustomerClient {

    @GetMapping("/customerinfo/{custid}")
    CustomerDTO getCustomerById(@PathVariable("custid") int custid);
}
