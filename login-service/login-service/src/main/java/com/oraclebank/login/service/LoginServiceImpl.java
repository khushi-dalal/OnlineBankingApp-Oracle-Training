package com.oraclebank.login.service;

import com.oraclebank.login.dto.SetPasswordDTO;
import com.oraclebank.login.entity.Login;
import com.oraclebank.login.repository.LoginRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class LoginServiceImpl implements LoginService {

    @Autowired
    private LoginRepository loginRepository;

    @Override
    public Login saveLogin(Login login) {
        return loginRepository.save(login);
    }

    @Override
    public List<Login> getAllLogins() {
        return loginRepository.findAll();
    }

    @Override
    public Login getLoginById(Long id) {
        Optional<Login> login = loginRepository.findById(id);
        return login.orElse(null);
    }

    @Override
    public Login updateLogin(Long id, Login updatedLogin) {
        return loginRepository.findById(id).map(existingLogin -> {
            existingLogin.setUsername(updatedLogin.getUsername());
            existingLogin.setLoginPassword(updatedLogin.getLoginPassword());
            existingLogin.setcustid(updatedLogin.getcustid());
            return loginRepository.save(existingLogin);
        }).orElse(null);
    }

    @Override
    public void deleteLogin(Long id) {
        loginRepository.deleteById(id);
    }
    @Override
    public Login authenticate(Long custid, String loginPassword) {
        System.out.println("Authenticating: " + custid + ", Password: " + loginPassword);
        Login login = loginRepository.findByCustidAndLoginPassword(custid, loginPassword);
        System.out.println("Login result: " + login);
        return login;
    }

    @Override
    public void setPassword(Long custid, String loginPassword) {
        Login login = loginRepository.findByCustid(custid);
        if (login == null) {
            login = new Login();
            login.setcustid(custid);
        }
        login.setLoginPassword(loginPassword);
        loginRepository.save(login);
    }
    
    @Override
    public Login getLoginByCustid(Long custid) {
        return loginRepository.findByCustid(custid);
    }
    
    @Override
    public boolean changePassword(int custid, SetPasswordDTO dto) {
        Login login = loginRepository.findByCustid((long) custid); // ✅ Get by custid, not ID

        if (login != null &&
            dto.getCurrentPassword() != null &&
            dto.getNewPassword() != null &&
            dto.getConfirmPassword() != null) {

            System.out.println("🔐 DB Password: " + login.getLoginPassword());
            System.out.println("🔐 Current Password Provided: " + dto.getCurrentPassword());

            if (dto.getCurrentPassword().equals(login.getLoginPassword())) {
                if (dto.getNewPassword().equals(dto.getConfirmPassword())) {
                    login.setLoginPassword(dto.getNewPassword());
                    loginRepository.save(login);
                    return true;
                } else {
                    System.out.println("❌ New passwords do not match");
                }
            } else {
                System.out.println("❌ Current password does not match DB");
            }
        } else {
            System.out.println("❌ Missing input or login not found");
        }

        return false;
    }
}
