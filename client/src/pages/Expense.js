import React, { useState, useEffect, useMemo } from "react";
import { useExpDataContext } from "../hooks/useExpDataContext";
import { useAuthContext } from "../hooks/useAuthContext";
import Modal from "react-bootstrap/Modal";

const Receipt = () => {
	const { data, dispatch } = useExpDataContext();
	const { user } = useAuthContext();
	const [_id, set_id] = useState("");
	const [name, setName] = useState("");
	const [showUpdateBtn, setShowUpdateBtn] = useState(false);
	const [docsPerPage, setDocsPerPage] = useState(5);
	const [currentPage, setCurrentPage] = useState(1);
	const [totalPages, setTotalPages] = useState(0);
	const [selectedExpense, setSelectedExpense] = useState(null);
	const [updated, setUpdated] = useState(false);
	const [newDoc, setNewDoc] = useState(false);
	const [deletion, setDeletion] = useState(true);
	const [description, setDescription] = useState("");
	const [paymentType, setPaymentType] = useState("");
	const [total, setTotal] = useState("");
	const [category, setCategory] = useState("");
	const [dateReceived, setDate] = useState("");
	const [error, setError] = useState(null);
	const [success, setSuccess] = useState("");
	const [emptyFields, setEmptyFields] = useState([]);

	useEffect(() => {
		const fetchData = async () => {
			const response = await fetch(
				`https://financialforge-mern.onrender.com/catalog/expense?currentPage=${currentPage}&docsPerPage=${docsPerPage}`,
				{
					mode: "cors",
					headers: {
						"Content-Type": "application/json",
						Authorization: `Bearer ${user.token}`,
					},
				},
			);

			const json = await response.json();

			if (response.ok) {
				dispatch({
					type: "SET_DATA",
					payload: json.expenseList,
				});

				const pageCount = Math.ceil(json.docTotal / docsPerPage);

				setTotalPages(pageCount);
				setCurrentPage((page) => Math.min(page, Math.max(1, pageCount)));

				setUpdated(false);
				setDeletion(false);
				setNewDoc(false);
			} else {
				console.log("Error Fetching Data", json.error);
			}
		};

		if (user) {
			fetchData();
		}
	}, [dispatch, user, currentPage, docsPerPage, updated, deletion, newDoc]);

	// Format currency
	const formatCurrency = (amount) => {
		return Number(amount).toLocaleString("en-US", {
			style: "currency",
			currency: "USD",
		});
	};

	// Reset form fields
	const resetForm = () => {
		set_id("");
		setName("");
		setDescription("");
		setTotal("");
		setDate("");
		setCategory("");
		setPaymentType("");
		setShowUpdateBtn(false);
		setError(null);
		setEmptyFields([]);
		setSuccess("");
	};

	// Create expense
	const submitHandler = async (e) => {
		e.preventDefault();

		if (!user) {
			setError("Unauthorized Access! Please log in.");
			return;
		}

		const expense = {
			name,
			description,
			paymentType,
			dateReceived,
			total,
			category,
		};

		const response = await fetch(
			"https://financialforge-mern.onrender.com/catalog/expense/create",
			{
				mode: "cors",
				method: "POST",
				body: JSON.stringify(expense),
				headers: {
					"Content-Type": "application/json",
					Authorization: `Bearer ${user.token}`,
				},
			},
		);

		const json = await response.json();

		if (!response.ok) {
			setError(json.error);
			setSuccess("");
			setEmptyFields(json.emptyFields || []);
		} else {
			resetForm();
			setSuccess("Success: New expense has been added!");
			dispatch({ type: "CREATE_DATA", payload: json });
			setNewDoc(true);
		}
	};

	// Pagination
	const handleDocsPerPage = (e) => {
		setDocsPerPage(Number(e.target.value));
		setCurrentPage(1);
	};

	const clickPage = (selectedPage) => {
		setCurrentPage(selectedPage);
	};

	const handleNextPage = () => {
		setCurrentPage((prevPage) => Math.min(prevPage + 1, Math.max(1, totalPages)));
	};

	const handlePrevPage = () => {
		setCurrentPage((prevPage) => Math.max(prevPage - 1, 1));
	};

	const pagesDisplay = useMemo(() => {
		return Array.from({ length: totalPages }, (_, index) => index + 1);
	}, [totalPages]);

	// Delete expense
	const handleDel = async (selectedItem) => {
		if (!user) {
			setError("Unauthorized Access! Please log in.");
			return;
		}

		const response = await fetch(
			"https://financialforge-mern.onrender.com/catalog/expense/" + selectedItem._id,
			{
				mode: "cors",
				method: "DELETE",
				headers: {
					Authorization: `Bearer ${user.token}`,
				},
			},
		);

		const json = await response.json();

		if (response.ok) {
			dispatch({ type: "DELETE_DATA", payload: json });
			setDeletion(true);

			if (_id === selectedItem._id) {
				resetForm();
			}
		} else {
			console.log("The response failed");
		}
	};

	// Populate form for editing
	const handleUpdate = (selectedItem) => {
		setName(selectedItem.name);
		setCategory(selectedItem.category);
		setDate(selectedItem.dateReceived.split("T")[0]);
		setDescription(selectedItem.description);
		setPaymentType(selectedItem.paymentType);
		setTotal(selectedItem.total);
		set_id(selectedItem._id);
		setShowUpdateBtn(true);
		setError(null);
		setSuccess("");
		setEmptyFields([]);
	};

	// Update expense
	const updateHandler = async (e) => {
		e.preventDefault();

		if (!user) {
			setError("Unauthorized Access! Please log in.");
			return;
		}

		const expense = {
			name,
			description,
			paymentType,
			dateReceived,
			total,
			category,
		};

		const response = await fetch(
			"https://financialforge-mern.onrender.com/catalog/expense/" + _id,
			{
				mode: "cors",
				method: "PUT",
				body: JSON.stringify(expense),
				headers: {
					"Content-Type": "application/json",
					Authorization: `Bearer ${user.token}`,
				},
			},
		);

		const json = await response.json();

		if (!response.ok) {
			setError(json.error);
			setSuccess("");
			setEmptyFields(json.emptyFields || []);
		} else {
			resetForm();
			setUpdated(true);
			setSuccess("Success: Expense has been updated!");
		}
	};

	return (
		<section>
			<div className='finance-display'>
				{/* Page Heading */}
				<div className='finance-display-heading'>
					<span className='finance-eyebrow'>Expense Management</span>

					<h1>Expenses</h1>

					<p>Track, organize, and manage your spending.</p>
				</div>

				{/* Expense Records */}
				<div className='finance-display-left'>
					<div className='finance-table-heading'>
						<h4>Expense Records</h4>

						<div className='count-display'>
							<p>Show:</p>

							<select
								aria-label='Records per page'
								value={docsPerPage}
								onChange={handleDocsPerPage}
							>
								<option value='5'>5</option>
								<option value='10'>10</option>
								<option value='15'>15</option>
							</select>
						</div>
					</div>

					{/* Expense Table */}
					<div className='finance-table-container'>
						<table className='finance-table'>
							<thead>
								<tr className='heading-columns-expense'>
									<th>Name</th>
									<th>Amount</th>
									<th>Date</th>
									<th>Action</th>
								</tr>
							</thead>

							<tbody className='expense-table-body'>
								{data &&
									data.map((item) => (
										<tr key={item._id}>
											<td className='name-td'>
												<button
													type='button'
													className='record-name-button'
													onClick={() => setSelectedExpense(item)}
												>
													{item.name}
												</button>
											</td>

											<td className='table-col-total'>
												<p>{formatCurrency(item.total)}</p>
											</td>

											<td>
												<p>{item.date_received_med}</p>
											</td>

											<td className='action-td'>
												<button
													type='button'
													className='edit-button'
													aria-label={`Edit ${item.name}`}
													onClick={() => handleUpdate(item)}
												>
													<span className='material-symbols-outlined'>edit</span>
												</button>

												<button
													type='button'
													className='delete-button'
													aria-label={`Delete ${item.name}`}
													onClick={() => handleDel(item)}
												>
													<span className='material-symbols-outlined'>delete</span>
												</button>
											</td>
										</tr>
									))}

								{data && data.length === 0 && (
									<tr>
										<td colSpan='4' className='finance-empty'>
											No expense records found.
										</td>
									</tr>
								)}
							</tbody>
						</table>
					</div>

					{/* Pagination */}
					<div className='pagination'>
						<button type='button' onClick={handlePrevPage} disabled={currentPage <= 1}>
							Prev
						</button>

						{pagesDisplay.map((index) => (
							<button
								type='button'
								key={index}
								className={currentPage === index ? "active-page" : ""}
								aria-current={currentPage === index ? "page" : undefined}
								onClick={() => clickPage(index)}
							>
								{index}
							</button>
						))}

						<button type='button' onClick={handleNextPage} disabled={currentPage >= totalPages}>
							Next
						</button>
					</div>
				</div>

				{/* Expense Form */}
				<aside className='finance-display-right'>
					<div className='finance-form-header'>
						<h2>{showUpdateBtn ? "Edit Expense" : "+ Add Expense"}</h2>
					</div>

					<form id='expense-form' onSubmit={showUpdateBtn ? updateHandler : submitHandler}>
						<label htmlFor='expense-form-name'>Title</label>

						<input
							id='expense-form-name'
							type='text'
							value={name}
							placeholder='Expense title'
							onChange={(e) => setName(e.target.value)}
							className={emptyFields.includes("name") ? "error" : ""}
						/>

						<label htmlFor='expense-description'>Description</label>

						<textarea
							id='expense-description'
							value={description}
							placeholder='Enter a description'
							onChange={(e) => setDescription(e.target.value)}
							className={emptyFields.includes("description") ? "error" : ""}
						/>

						<label htmlFor='expense-category'>Category</label>

						<select
							id='expense-category'
							value={category}
							onChange={(e) => setCategory(e.target.value)}
							className={emptyFields.includes("category") ? "error" : ""}
						>
							<option value=''>Select category</option>
							<option value='Entertainment'>Entertainment</option>
							<option value='Food'>Food</option>
							<option value='House'>House</option>
							<option value='Car'>Car</option>
							<option value='Work'>Work</option>
							<option value='Clothing'>Clothing</option>
							<option value='Pet'>Pet</option>
							<option value='Self-Care'>Self-Care</option>
							<option value='Other'>Other</option>
						</select>

						<label htmlFor='expense-type'>Payment Type</label>

						<select
							id='expense-type'
							value={paymentType}
							onChange={(e) => setPaymentType(e.target.value)}
							className={emptyFields.includes("paymentType") ? "error" : ""}
						>
							<option value=''>Select payment type</option>
							<option value='Debit'>Debit</option>
							<option value='Credit'>Credit</option>
							<option value='Cash'>Cash</option>
							<option value='Gift Card'>Gift Card</option>
							<option value='Check'>Check</option>
							<option value='Other'>Other</option>
						</select>

						<label htmlFor='expense-total'>Amount</label>

						<input
							id='expense-total'
							type='number'
							step='0.01'
							value={total}
							placeholder='0.00'
							onChange={(e) => setTotal(e.target.value)}
							className={emptyFields.includes("total") ? "error" : ""}
						/>

						<label htmlFor='expense-date'>Date Paid</label>

						<input
							id='expense-date'
							type='date'
							value={dateReceived}
							onChange={(e) => setDate(e.target.value)}
							className={emptyFields.includes("dateReceived") ? "error" : ""}
						/>

						<button type='submit' className='finance-submit'>
							{showUpdateBtn ? "Update Expense" : "Add Expense"}
						</button>

						{showUpdateBtn && (
							<button type='button' className='finance-cancel' onClick={resetForm}>
								Cancel
							</button>
						)}

						{error && (
							<p className='error-message' role='alert'>
								{error}
							</p>
						)}

						{success && (
							<p className='success-message' role='status'>
								{success}
							</p>
						)}
					</form>
				</aside>
			</div>

			{/* Expense Details Modal */}
			<Modal
				show={selectedExpense !== null}
				onHide={() => setSelectedExpense(null)}
				size='lg'
				centered
				keyboard
			>
				{selectedExpense && (
					<>
						<Modal.Header closeButton>
							<Modal.Title id='modal-content-header'>{selectedExpense.name}</Modal.Title>
						</Modal.Header>

						<Modal.Body>
							<p>
								<strong>Date Paid: </strong>
								{selectedExpense.dateReceived.split("T")[0]}
							</p>

							<p>
								<strong>Category: </strong>
								{selectedExpense.category}
							</p>

							<p>
								<strong>Payment Type: </strong>
								{selectedExpense.paymentType}
							</p>

							<p>
								<strong>Total: </strong>
								{formatCurrency(selectedExpense.total)}
							</p>
						</Modal.Body>

						<Modal.Footer>{selectedExpense.description}</Modal.Footer>
					</>
				)}
			</Modal>
		</section>
	);
};

export default Receipt;
