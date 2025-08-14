package com.oraclebank.login.service;

import com.oraclebank.login.dto.SetPasswordDTO;
import com.oraclebank.login.entity.Login;
import java.util.List;

public interface LoginService {
    Login saveLogin(Login login);
    List<Login> getAllLogins();
    Login getLoginById(Long id);
    Login updateLogin(Long id, Login updatedLogin);
    void deleteLogin(Long id);
	
	Login authenticate(Long custid, String loginPassword);
	void setPassword(Long custid, String loginPassword);

	Login getLoginByCustid(Long custid);

	boolean changePassword(int custid, SetPasswordDTO dto);
	
}
