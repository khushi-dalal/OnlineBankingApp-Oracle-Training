define(['knockout'], function(ko) {
  function DashboardViewModel() {
    console.log("Dashboard ViewModel loaded");
    var self = this;
    self.message = ko.observable("You're on the dashboard.");
  }
  return DashboardViewModel;
});
