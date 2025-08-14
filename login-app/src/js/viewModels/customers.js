define(['../accUtils'], function (accUtils) {
  function CustomerViewModel() {
    this.connected = async () => {
      accUtils.announce('Customers page loaded.', 'assertive');
      document.title = "Customers";

      const customerListDiv = document.getElementById('customerList');

      try {
        // Fetch custid stored during login
        const custid = localStorage.getItem('custid');
        if (!custid) {
          customerListDiv.textContent = "No customer is currently logged in.";
          return;
        }

        const response = await fetch(`http://localhost:8069/customers/2`);
        if (!response.ok) throw new Error(`HTTP error! Status: ${response.status}`);

        const customer = await response.json();
        console.log("Fetched customer:", customer);

        customerListDiv.innerHTML = `
          <div><strong>ID:</strong> ${customer.custid}</div>
          <div><strong>Name:</strong> ${customer.name}</div>
          <div><strong>Email:</strong> ${customer.email}</div>
        `;

      } catch (err) {
        console.error("Failed to load customer data:", err);
        customerListDiv.textContent = "Failed to load customer data.";
      }
    };

    this.disconnected = () => {};
    this.transitionCompleted = () => {};
  }


  return CustomerViewModel;
});
