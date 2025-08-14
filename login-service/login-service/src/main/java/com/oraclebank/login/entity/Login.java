package com.oraclebank.login.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.SequenceGenerator;
import jakarta.persistence.Table;

@Entity
@Table(name = "LOGIN")
public class Login {

    @Id
    @SequenceGenerator(name = "login_seq", sequenceName = "login_seq", allocationSize = 1)
    @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "login_seq")

    @Column(name = "LOGINID")
    private Long loginId;

    @Column(name = "USERNAME")
    private String username;

    @Column(name = "PASSWORD")
    private String loginPassword;

    @Column(name = "CUSTID")
    private Long custid;

    // Getters and Setters

    public Long getLoginId() {
        return loginId;
    }

    public void setLoginId(Long loginId) {
        this.loginId = loginId;
    }

    public String getUsername() {
        return username;
    }

    public void setUsername(String username) {
        this.username = username;
    }

    public String getLoginPassword() {
        return loginPassword;
    }

    public void setLoginPassword(String loginPassword) {
        this.loginPassword = loginPassword;
    }

    public Long getcustid() {
        return custid;
    }

    public void setcustid(Long i) {
        this.custid = i;
    }
}