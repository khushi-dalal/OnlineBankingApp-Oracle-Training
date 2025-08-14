define([
  'knockout',
  'ojs/ojarraydataprovider',
  'ojs/ojlistdataproviderview',
  'ojs/ojchart',
  'ojs/ojtable',
  'ojs/ojlistview',
  'ojs/ojlistitemlayout',
  'ojs/ojlabel',
  'ojs/ojavatar',
  'ojs/ojprogress-circle'
], function (ko, ArrayDataProvider, ListDataProviderView) {
  function CustomerChartsViewModel() {
    const self = this;

    self.isLoading = ko.observable(true);
    self.payeeData = ko.observableArray([]);

    // Data Providers
    self.chartDataProvider = ko.observable();
    self.tableDataProvider = ko.observable();
    self.listDataProvider = ko.observable();

    // Load data from backend
    fetch('http://localhost:8069/payees')
      .then(response => {
        if (!response.ok) throw new Error("Failed to fetch data");
        return response.json();
      })
      .then(data => {
        self.payeeData(data);
        self.chartDataProvider(new ArrayDataProvider(data, { keyAttributes: 'payeeid' }));
        self.tableDataProvider(new ArrayDataProvider(data, { keyAttributes: 'payeeid' }));
        self.listDataProvider(new ListDataProviderView(new ArrayDataProvider(data, { keyAttributes: 'payeeid' })));
        self.isLoading(false);
      })
      .catch(err => {
        console.error("Error loading payees:", err);
        self.isLoading(false);
      });

    // Chart series data
    self.chartGroups = ko.observableArray([]);
    self.chartSeries = ko.observableArray([]);

    self.payeeData.subscribe(newData => {
      const banks = {};
      newData.forEach(p => {
        banks[p.bank] = (banks[p.bank] || 0) + 1;
      });

      self.chartGroups(Object.keys(banks));
      self.chartSeries([{
        name: "Payees per Bank",
        items: Object.values(banks)
      }]);
    });
  }

  return CustomerChartsViewModel;
});
