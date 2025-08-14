package com.example.demo.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "payee")
public class PayeeInfo {

    @Id
    @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "payee_seq")
    @SequenceGenerator(name = "payee_seq", sequenceName = "PAYEE_SEQ", allocationSize = 1)
    @Column(name = "payeeid")
    private Integer payeeid;

    @Column(name = "name")
    private String name;

    @Column(name = "bank")
    private String bank;

    @Column(name = "ifsc")
    private String ifsc;

    @Column(name = "accno")
    private String accno;

    @Column(name = "custid")
    private Integer custid; 

    // Constructors
    public PayeeInfo() {
    }

    // Getters and Setters
    public Integer getPayeeid() {
        return payeeid;
    }

    public void setPayeeid(Integer payeeid) {
        this.payeeid = payeeid;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getBank() {
        return bank;
    }

    public void setBank(String bank) {
        this.bank = bank;
    }

    public String getIfsc() {
        return ifsc;
    }

    public void setIfsc(String ifsc) {
        this.ifsc = ifsc;
    }

    public String getAccno() {
        return accno;
    }

    public void setAccno(String accno) {
        this.accno = accno;
    }

    public Integer getCustid() {
        return custid;
    }

    public void setCustid(Integer custid) {
        this.custid = custid;
    }
}
