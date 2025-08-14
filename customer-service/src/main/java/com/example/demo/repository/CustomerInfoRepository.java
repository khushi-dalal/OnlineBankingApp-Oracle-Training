package com.example.demo.repository;

import com.example.demo.entity.CustomerInfo;


import java.util.Date;
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

public interface CustomerInfoRepository extends JpaRepository<CustomerInfo, Integer> {
    CustomerInfo findByEmail(String email);
    CustomerInfo findByPan(String pan);
    CustomerInfo findByAadharNumber(String aadharNumber);
    List<CustomerInfo> findByAccountStatusIgnoreCase(String accountStatus);
    List<CustomerInfo> findByDob(Date dob);
    Optional<CustomerInfo> findByCustid(int custid);
}
