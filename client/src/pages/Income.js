import { useEffect, useState, useRef, useMemo } from "react";
import { useIncDataContext } from "../hooks/useIncDataContext";
import { useAuthContext } from "../hooks/useAuthContext";
import Modal from "react-bootstrap/Modal";

function Income() {
	const { data, dispatch } = useIncDataContext();
	const { user } = useAuthContext();
	const [incID, setIncID] = useState("");
	const [name, setName] = useState("");
	const [showUpdateBtn, setShowUpdateBtn] = useState(false);
	const [newInc, setNewInc] = useState();
	const [updated, setUpdated] = useState(false);
	//const [isLoading, setIsLoading] = useState(true);
	const [deletion, setDeletion] = useState(true);
	const [docsPerPage, setDocsPerPage] = useState(5);
	const [currentPage, setCurrentPage] = useState(1);
	const [totalPages, setTotalPages] = useState();
	const [selectedIncome, setSelectedIncome] = useState(null);
	const [description, setDescription] = useState("");
	const [category, setCategory] = useState("");
	const [total, setTotal] = useState("");
	const [dateReceived, setDate] = useState("");
	const [error, setError] = useState(null);
	const [success, setSuccess] = useState("");
	const [emptyFields, setEmptyFields] = useState([]);
	const incomeTableDisplayRef = useRef(null);

	useEffect(() => {
		const fetchIncome = async () => {
			const response = await fetch(
				`https://financialforge-mern.onrender.com/catalog/income?currentPage=${currentPage}&docsPerPage=${docsPerPage}`,
				{
					headers: {
						mode: "cors",
						"Content-Type": "application/json",
						Authorization: `Bearer ${user.token}`,
					},
				},
			);
			const json = await response.json();

			if (response.ok) {
				dispatch({ type: "SET_DATA", payload: json.incomeList });
				setTotalPages(Math.ceil(json.docTotal / docsPerPage));
				//setIsLoading(false);
				setUpdated(false);
				setNewInc(false);
				setDeletion(false);
			} else if (!response.ok) {
				console.log("Error Fetching Data", json.error);
				//setIsLoading(true);
			}
		};
		if (!user) {
			console.log("Unauthorized Access! Please login or create an account to continue.");
		} else {
			fetchIncome();
		}
	}, [dispatch, user, currentPage, docsPerPage, updated, newInc, deletion]);

	//form submission handler
	const submitHandler = async (e) => {
		e.preventDefault();
		if (!user) {
			setError("Unathorized Access!");
			return;
		}
		// create income object from input data
		const income = {
			name,
			description,
			category,
			total,
			dateReceived,
		};
		//post request to server with income object
		const response = await fetch("https://financialforge-mern.onrender.com/catalog/income/create", {
			method: "POST",
			body: JSON.stringify(income),
			headers: {
				"Content-Type": "application/json",
				Authorization: `Bearer ${user.token}`,
			},
		});
		const json = await response.json();

		// handle error or success
		if (!response.ok) {
			setError(json.error);
			setSuccess("");
			setEmptyFields(json.emptyFields);
		} else if (response.ok) {
			setName("");
			setDescription("");
			setCategory("");
			setTotal("");
			setDate("");
			setError(null);
			setEmptyFields([]);
			setNewInc(true);
			setSuccess("Success: New income has been added!");
			dispatch({ type: "CREATE_DATA", payload: json });
		}
	};

	//form update handler
	const handleUpdate = (selectedItem) => {
		setName(selectedItem.name);
		setCategory(selectedItem.category);
		setDate(selectedItem.dateReceived.split("T")[0]);
		setDescription(selectedItem.description);
		setTotal(selectedItem.total);
		setIncID(selectedItem._id);
		setShowUpdateBtn(true);
	};
	//api update handler
	const updateHandler = async (e) => {
		e.preventDefault();
		// income object from input data
		if (!user) {
			setError("Unauthorized Access! Please login or create an account to continue.");
			return;
		}
		const income = {
			name,
			description,
			dateReceived,
			total,
			category,
		};

		// put request to server to update single income document
		const response = await fetch(
			"https://financialforge-mern.onrender.com/catalog/income/" + incID,
			{
				method: "PUT",
				body: JSON.stringify(income),
				headers: {
					mode: "cors",
					"Content-Type": "application/json",
					Authorization: `Bearer ${user.token}`,
				},
			},
		);

		const json = await response.json();
		// handle error and success
		if (!response.ok) {
			setError(json.error);
			setSuccess("");
		} else {
			setName("");
			setDescription("");
			setTotal("");
			setDate("");
			setCategory("");
			setError(null);
			setEmptyFields([]);
			setShowUpdateBtn(false);
			setUpdated(true);
			setSuccess("Success: Income has been updated!");
		}
	};
	//delete handler
	const handleDel = async (selectedItem) => {
		// check if user is logged in
		if (!user) {
			setError("Unauthorized Access! Please login or create an account to continue.");
			return;
		}
		//fetch request to server
		const response = await fetch(
			"https://financialforge-mern.onrender.com/catalog/income/" + selectedItem._id,
			{
				mode: "cors",
				method: "DELETE",
				headers: { Authorization: `Bearer ${user.token}` },
			},
		);
		const json = await response.json();

		if (response.ok) {
			dispatch({ type: "DELETE_DATA", payload: json });
			setDeletion(true);
		} else {
			console.log("The response failed");
		}
	};

	const clearBtn = (e) => {
		e.preventDefault();
		setName("");
		setDescription("");
		setCategory("");
		setTotal("");
		setDate("");
		setShowUpdateBtn(false);
		setError(null);
		setSuccess(null);
	};
	const handleDocsPerPage = (e) => {
		setDocsPerPage(Number(e.target.value));
		setCurrentPage(1);
	};
	const clickPage = (selectedPage) => {
		setCurrentPage(selectedPage);
		// selected page color change to blue previous page back to white
	};
	const handleNextPage = () => {
		setCurrentPage((prevPage) => Math.min(prevPage + 1, totalPages));
	};
	const handlePrevPage = () => {
		setCurrentPage((prevPage) => Math.max(prevPage - 1, 1));
	};
	const pagesDisplay = useMemo(() => {
		return Array.from({ length: totalPages }, (_, index) => index + 1);
	}, [totalPages]);

	return (
		<section>
			<div className='finance-display'>
				<div className='finance-display-heading'>
					<span className='finance-eyebrow'>Income Management</span>
					<h1>Income</h1>
					<p>Track and manage your sources of income.</p>
				</div>
				<div className='finance-display-left'>
					<div className='finance-table-heading'>
						<h4>Income Records</h4>
						<div className='count-display'>
							<p>Show:</p>
							<select
								aria-label='Records per page'
								value={docsPerPage}
								onChange={handleDocsPerPage}
							>
								<option value={5}>5</option>
								<option value={10}>10</option>
								<option value={15}>15</option>
							</select>
						</div>
					</div>
					<div className='finance-table-container' ref={incomeTableDisplayRef}>
						<table className='finance-table'>
							<thead>
								<tr className='heading-columns-income'>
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
													onClick={() => setSelectedIncome(item)}
												>
													{item.name}
												</button>
											</td>
											<Modal
												show={selectedIncome !== null}
												onHide={() => setSelectedIncome(null)}
												size='lg'
												centered
												keyboard
											>
												{selectedIncome && (
													<>
														<Modal.Header closeButton>
															<Modal.Title id='modal-content-header'>
																{selectedIncome.name}
															</Modal.Title>
														</Modal.Header>

														<Modal.Body>
															<p>
																<strong>Date Received: </strong>
																{selectedIncome.dateReceived.split("T")[0]}
															</p>

															<p>
																<strong>Category: </strong>
																{selectedIncome.category}
															</p>

															<p>
																<strong>Total: </strong>
																{Number(selectedIncome.total).toLocaleString("en-US", {
																	style: "currency",
																	currency: "USD",
																})}
															</p>
														</Modal.Body>

														<Modal.Footer>{selectedIncome.description}</Modal.Footer>
													</>
												)}
											</Modal>
											<td className='table-col-total'>
												<p>
													{Number(item.total).toLocaleString("en-US", {
														style: "currency",
														currency: "USD",
													})}
												</p>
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
							</tbody>
						</table>
					</div>
					<div className='pagination'>
						<button onClick={handlePrevPage} disabled={currentPage <= 1}>
							Prev
						</button>

						{pagesDisplay.map((index) => (
							<button
								key={index}
								className={currentPage === index ? "active-page" : ""}
								aria-current={currentPage === index ? "page" : undefined}
								onClick={() => clickPage(index)}
							>
								{index}
							</button>
						))}

						<button onClick={handleNextPage} disabled={!totalPages || currentPage >= totalPages}>
							Next
						</button>
					</div>
				</div>
				<aside className='finance-display-right'>
					<div className='finance-form-header'>
						<h2>{showUpdateBtn ? "Edit Income" : "+ Add Income"}</h2>
					</div>

					<form id='income-form' onSubmit={showUpdateBtn ? updateHandler : submitHandler}>
						<label htmlFor='income-title'>Title</label>
						<input
							id='income-title'
							type='text'
							placeholder='Income name'
							value={name}
							onChange={(e) => setName(e.target.value)}
							className={emptyFields.includes("name") ? "error" : ""}
						/>

						<label htmlFor='income-description'>Description</label>
						<textarea
							id='income-description'
							placeholder='Enter description'
							value={description}
							onChange={(e) => setDescription(e.target.value)}
							className={emptyFields.includes("description") ? "error" : ""}
						/>

						<label htmlFor='income-category'>Category</label>
						<select
							id='income-category'
							value={category}
							onChange={(e) => setCategory(e.target.value)}
							className={emptyFields.includes("category") ? "error" : ""}
						>
							<option value=''>Select category</option>
							<option value='Job'>Job</option>
							<option value='Gift'>Gift</option>
							<option value='Investment'>Investment</option>
							<option value='Savings'>Savings</option>
							<option value='Other'>Other</option>
						</select>

						<label htmlFor='income-total'>Amount</label>
						<input
							id='income-total'
							type='number'
							step='0.01'
							placeholder='0.00'
							value={total}
							onChange={(e) => setTotal(e.target.value)}
							className={emptyFields.includes("total") ? "error" : ""}
						/>

						<label htmlFor='income-date'>Date Received</label>
						<input
							id='income-date'
							type='date'
							value={dateReceived}
							onChange={(e) => setDate(e.target.value)}
							className={
								emptyFields.includes("date") || emptyFields.includes("dateReceived") ? "error" : ""
							}
						/>

						<button type='submit' className='finance-submit'>
							{showUpdateBtn ? "Update Income" : "Add Income"}
						</button>

						{showUpdateBtn && (
							<button type='button' className='finance-cancel' onClick={clearBtn}>
								Cancel
							</button>
						)}

						<div className='warning-text'>
							{error && <p className='error-message'>{error}</p>}
							{success && <p className='success-message'>{success}</p>}
						</div>
					</form>
				</aside>
			</div>
		</section>
	);
}

export default Income;
