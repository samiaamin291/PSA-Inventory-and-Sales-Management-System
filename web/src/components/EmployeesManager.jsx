
import { useEffect, useState } from "react";
import { apiFetch, apiUrl } from "../api";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  RefreshCw,
  Users,
  UserCheck,
  Wallet,
} from "lucide-react";

const API = apiUrl("employees");

const emptyForm = {
  employeeId: "",
  name: "",
  email: "",
  phone: "",
  position: "",
  department: "",
  salary: "",
  joiningDate: new Date().toISOString().slice(0, 10),
  status: "Active",
};

function EmployeesManager() {
  const [employees, setEmployees] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // FETCH EMPLOYEES
  const fetchEmployees = async () => {
    try {
      const response = await apiFetch(API);

      if (!response.ok) {
        throw new Error("Unable to fetch employees.");
      }

      const data = await response.json();
      setEmployees(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || "Failed to load employees.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Async API data updates are required to populate this screen after mount.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchEmployees();
  }, []);

  // HANDLE INPUT CHANGE
  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // RESET FORM
  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
    setMessage("");
    setError("");
  };

  // ADD / UPDATE EMPLOYEE
  const handleSubmit = async (e) => {
    e.preventDefault();

    setMessage("");
    setError("");

    if (!form.employeeId.trim()) {
      setError("Please enter Employee ID.");
      return;
    }

    if (!form.name.trim()) {
      setError("Please enter Employee Name.");
      return;
    }

    if (form.salary === "" || Number(form.salary) < 0) {
      setError("Please enter a valid salary.");
      return;
    }

    const employeeData = {
      ...form,
      employeeId: form.employeeId.trim(),
      name: form.name.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      position: form.position.trim(),
      department: form.department.trim(),
      salary: Number(form.salary),
    };

    try {
      const url = editingId ? `${API}/${editingId}` : API;

      const response = await apiFetch(url, {
        method: editingId ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(employeeData),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Unable to save employee."
        );
      }

      setMessage(
        editingId
          ? "Employee updated successfully!"
          : "Employee added successfully!"
      );

      resetForm();
      await fetchEmployees();
    } catch (err) {
      setError(err.message || "Something went wrong.");
    }
  };

  // EDIT EMPLOYEE
  const handleEdit = (employee) => {
    setForm({
      employeeId: employee.employeeId || "",
      name: employee.name || "",
      email: employee.email || "",
      phone: employee.phone || "",
      position: employee.position || "",
      department: employee.department || "",
      salary: employee.salary ?? "",
      joiningDate: employee.joiningDate
        ? employee.joiningDate.slice(0, 10)
        : new Date().toISOString().slice(0, 10),
      status: employee.status || "Active",
    });

    setEditingId(employee._id);
    setMessage("");
    setError("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // DELETE EMPLOYEE
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this employee?")) {
      return;
    }

    setMessage("");
    setError("");

    try {
      const response = await apiFetch(`${API}/${id}`, {
        method: "DELETE",
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Unable to delete employee."
        );
      }

      setMessage("Employee deleted successfully!");
      await fetchEmployees();
    } catch (err) {
      setError(err.message || "Failed to delete employee.");
    }
  };

  // SEARCH EMPLOYEES
  const filteredEmployees = employees.filter((employee) => {
    const search = searchTerm.toLowerCase();

    return (
      employee.employeeId?.toLowerCase().includes(search) ||
      employee.name?.toLowerCase().includes(search) ||
      employee.email?.toLowerCase().includes(search) ||
      employee.phone?.toLowerCase().includes(search) ||
      employee.position?.toLowerCase().includes(search) ||
      employee.department?.toLowerCase().includes(search) ||
      employee.status?.toLowerCase().includes(search)
    );
  });

  // SUMMARY
  const totalEmployees = employees.length;

  const activeEmployees = employees.filter(
    (employee) => employee.status === "Active"
  ).length;

  const totalSalary = employees.reduce(
    (total, employee) => total + Number(employee.salary || 0),
    0
  );

  // FORMAT SALARY
  const formatSalary = (salary) => {
    return `PKR ${Number(salary || 0).toLocaleString("en-PK")}`;
  };

  return (
    <div className="module-page inventory-page employees-page">

      {/* PAGE HEADER */}
      <div className="module-toolbar">
        <div>
          <div className="breadcrumb">
            Dashboard / Employees
          </div>

          <h2>Employee Management</h2>

          <p>
            Manage team profiles, roles, and employment information.
          </p>
        </div>

        <button
          type="button"
          className="finance-refresh-button"
          onClick={fetchEmployees}
          disabled={loading}
        >
          <RefreshCw size={16} />
          {loading ? "Loading..." : "Refresh"}
        </button>
      </div>

      {/* SUMMARY CARDS */}
      <div className="finance-summary">

        <div className="finance-summary-card">
          <div className="finance-summary-icon">
            <Users size={22} />
          </div>

          <div>
            <span>Total Employees</span>
            <h3>{totalEmployees}</h3>
          </div>
        </div>

        <div className="finance-summary-card">
          <div className="finance-summary-icon">
            <UserCheck size={22} />
          </div>

          <div>
            <span>Active Employees</span>
            <h3>{activeEmployees}</h3>
          </div>
        </div>

        <div className="finance-summary-card">
          <div className="finance-summary-icon">
            <Wallet size={22} />
          </div>

          <div>
            <span>Total Monthly Salary</span>
            <h3>{formatSalary(totalSalary)}</h3>
          </div>
        </div>

      </div>

      {/* PAGE DESCRIPTION */}
      <div className="inventory-heading">
        <div>
          <h2>Employee Directory</h2>
          <p>
            Manage employee details, roles, and employment status.
          </p>
        </div>
      </div>

      {/* SUCCESS MESSAGE */}
      {message && (
        <div className="inventory-message success-message">
          {message}
        </div>
      )}

      {/* ERROR MESSAGE */}
      {error && (
        <div className="order-error-message">
          {error}
        </div>
      )}

      {/* EMPLOYEE FORM */}
      <section className="inventory-card">

        <div className="inventory-card-title">
          <Users size={19} />
          <h3>
            {editingId ? "Update Employee" : "Add New Employee"}
          </h3>
        </div>

        <form onSubmit={handleSubmit}>

          <div className="inventory-form-grid">

            <div className="inventory-field">
              <input
                type="text"
                name="employeeId"
                placeholder="Employee ID *"
                value={form.employeeId}
                onChange={handleChange}
                required
              />
            </div>

            <div className="inventory-field">
              <input
                type="text"
                name="name"
                placeholder="Employee Name *"
                value={form.name}
                onChange={handleChange}
                required
              />
            </div>

            <div className="inventory-field">
              <input
                type="email"
                name="email"
                placeholder="Email Address"
                value={form.email}
                onChange={handleChange}
              />
            </div>

            <div className="inventory-field">
              <input
                type="tel"
                name="phone"
                placeholder="Phone Number"
                value={form.phone}
                onChange={handleChange}
              />
            </div>

            <div className="inventory-field">
              <input
                type="text"
                name="position"
                placeholder="Job Position"
                value={form.position}
                onChange={handleChange}
              />
            </div>

            <div className="inventory-field">
              <input
                type="text"
                name="department"
                placeholder="Department"
                value={form.department}
                onChange={handleChange}
              />
            </div>

            <div className="inventory-field">
              <input
                type="number"
                name="salary"
                placeholder="Monthly Salary (PKR) *"
                value={form.salary}
                onChange={handleChange}
                min="0"
                required
              />
            </div>

            <div className="inventory-field">
              <input
                type="date"
                name="joiningDate"
                value={form.joiningDate}
                onChange={handleChange}
              />
            </div>

            <div className="inventory-field">
              <select
                name="status"
                value={form.status}
                onChange={handleChange}
                className="order-select"
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>

          </div>

          {/* FORM BUTTONS */}
          <div className="inventory-form-buttons">

            <button
              type="submit"
              className="inventory-add-button"
            >
              <Plus size={16} />
              {editingId ? "Update Employee" : "Add Employee"}
            </button>

            {editingId && (
              <button
                type="button"
                className="inventory-cancel-button"
                onClick={resetForm}
              >
                Cancel
              </button>
            )}

          </div>

        </form>
      </section>

      {/* EMPLOYEE RECORDS */}
      <section className="inventory-card products-card">

        <div className="products-header">

          <div>
            <h3>
              All Employee Records ({filteredEmployees.length})
            </h3>

            <p>
              View and manage your employee information.
            </p>
          </div>

          <div className="product-search">
            <Search size={17} />

            <input
              type="text"
              placeholder="Search employees..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

        </div>

        {/* EMPLOYEE TABLE */}
        <div className="inventory-table-wrapper">
          <table className="inventory-table order-table">

            <thead>
              <tr>
                <th>EMPLOYEE ID</th>
                <th>NAME</th>
                <th>EMAIL</th>
                <th>PHONE</th>
                <th>POSITION</th>
                <th>DEPARTMENT</th>
                <th>SALARY</th>
                <th>JOINING DATE</th>
                <th>STATUS</th>
                <th>ACTIONS</th>
              </tr>
            </thead>

            <tbody>
              {filteredEmployees.length === 0 ? (
                <tr>
                  <td colSpan="10" className="empty-table">
                    {loading
                      ? "Loading employee records..."
                      : "No employee records found."}
                  </td>
                </tr>
              ) : (
                filteredEmployees.map((employee) => (
                  <tr key={employee._id}>

                    <td>{employee.employeeId}</td>

                    <td>{employee.name}</td>

                    <td>{employee.email || "-"}</td>

                    <td>{employee.phone || "-"}</td>

                    <td>{employee.position || "-"}</td>

                    <td>{employee.department || "-"}</td>

                    <td>{formatSalary(employee.salary)}</td>

                    <td>
                      {employee.joiningDate
                        ? new Date(employee.joiningDate).toLocaleDateString()
                        : "-"}
                    </td>

                    <td>
                      <span
                        className={`finance-type ${
                          employee.status === "Active"
                            ? "finance-income"
                            : "finance-expense"
                        }`}
                      >
                        {employee.status || "Active"}
                      </span>
                    </td>

                    <td>
                      <div className="inventory-actions">

                        <button
                          type="button"
                          className="edit-button"
                          onClick={() => handleEdit(employee)}
                          title="Edit Employee"
                        >
                          <Pencil size={15} />
                        </button>

                        <button
                          type="button"
                          className="delete-button"
                          onClick={() => handleDelete(employee._id)}
                          title="Delete Employee"
                        >
                          <Trash2 size={15} />
                        </button>

                      </div>
                    </td>

                  </tr>
                ))
              )}
            </tbody>

          </table>
        </div>

      </section>

    </div>
  );
}

export default EmployeesManager;

