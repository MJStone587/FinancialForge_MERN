import { useEffect, useState } from "react";
import { useAuthContext } from "../hooks/useAuthContext";

const formatCurrency = (amount) => {
	return Number(amount).toLocaleString("en-US", {
		style: "currency",
		currency: "USD",
	});
};

const calculateTotal = (records) => {
	return records.reduce((total, item) => total + Number(item.total), 0);
};

const calculateBreakdown = (records) => {
	const categories = records.reduce((result, item) => {
		const category = item.category || "Other";

		result[category] = (result[category] || 0) + Number(item.total);

		return result;
	}, Object.create(null));

	return Object.entries(categories).sort((a, b) => b[1] - a[1]);
};

// Category breakdown component
const CategoryBreakdown = ({ title, records, total, type }) => {
	const categories = calculateBreakdown(records);

	return (
		<div className={`summary-card summary-breakdown ${type}`}>
			<h2>{title}</h2>

			{categories.length === 0 && <p className='summary-empty'>No records available.</p>}

			{categories.map(([category, amount]) => {
				const percentage = total > 0 ? (amount / total) * 100 : 0;

				return (
					<div className='summary-category' key={category}>
						<div className='summary-category-heading'>
							<span>{category}</span>

							<strong>{formatCurrency(amount)}</strong>
						</div>

						<div
							className='summary-progress-track'
							role='progressbar'
							aria-label={category}
							aria-valuemin={0}
							aria-valuemax={100}
							aria-valuenow={Math.max(0, Math.min(100, percentage))}
						>
							<div
								className='summary-progress-fill'
								style={{
									width: `${Math.max(0, Math.min(100, percentage))}%`,
								}}
							/>
						</div>

						<span className='summary-percentage'>{percentage.toFixed(1)}%</span>
					</div>
				);
			})}
		</div>
	);
};

// Transaction table component
const SummaryTable = ({ title, records, type }) => {
	const [showAll, setShowAll] = useState(false);

	const isExpense = type === "expense";

	const visibleRecords = showAll ? records : records.slice(0, 5);

	return (
		<div className={`summary-card summary-records ${type}`}>
			<div className='summary-table-heading'>
				<h2>{title}</h2>

				<span className='summary-record-count'>{records.length} records</span>
			</div>

			<div className='finance-table-container'>
				<table className='finance-table'>
					<thead>
						<tr>
							<th>Name</th>
							<th>Category</th>

							{isExpense && <th>Payment Type</th>}

							<th>Amount</th>
						</tr>
					</thead>

					<tbody>
						{visibleRecords.map((item) => (
							<tr key={item._id}>
								<td>{item.name}</td>
								<td>{item.category}</td>

								{isExpense && <td>{item.paymentType}</td>}

								<td className='table-col-total'>
									<p>{formatCurrency(item.total)}</p>
								</td>
							</tr>
						))}

						{records.length === 0 && (
							<tr>
								<td colSpan={isExpense ? 4 : 3} className='finance-empty'>
									No records available.
								</td>
							</tr>
						)}
					</tbody>
				</table>
			</div>

			<div className='summary-table-footer'>
				<span>Total</span>

				<strong>{formatCurrency(calculateTotal(records))}</strong>
			</div>

			{records.length > 5 && (
				<button
					type='button'
					className='summary-view-button'
					aria-expanded={showAll}
					onClick={() => setShowAll(!showAll)}
				>
					{showAll ? "Show Less" : `View All ${records.length} Records`}
				</button>
			)}
		</div>
	);
};

function Summary() {
	const { user } = useAuthContext();

	const [records, setRecords] = useState({
		income: [],
		expense: [],
	});

	const [request, setRequest] = useState({
		loading: true,
		error: null,
		retry: 0,
	});

	// Retrieve income and expense records
	useEffect(() => {
		if (!user) return;

		const controller = new AbortController();

		const fetchData = async () => {
			setRequest((previous) => ({
				...previous,
				loading: true,
				error: null,
			}));

			try {
				const options = {
					headers: {
						Authorization: `Bearer ${user.token}`,
					},
					signal: controller.signal,
				};

				const [incomeResponse, expenseResponse] = await Promise.all([
					fetch("https://financialforge-mern.onrender.com/catalog/income", options),
					fetch("https://financialforge-mern.onrender.com/catalog/expense", options),
				]);

				if (!incomeResponse.ok || !expenseResponse.ok) {
					throw new Error("Unable to retrieve financial records.");
				}

				const [incomeData, expenseData] = await Promise.all([
					incomeResponse.json(),
					expenseResponse.json(),
				]);

				if (!Array.isArray(incomeData) || !Array.isArray(expenseData)) {
					throw new Error("Unexpected financial data format.");
				}

				if (controller.signal.aborted) return;

				setRecords({
					income: incomeData,
					expense: expenseData,
				});

				setRequest((previous) => ({
					...previous,
					loading: false,
					error: null,
				}));
			} catch (error) {
				if (controller.signal.aborted) return;

				setRequest((previous) => ({
					...previous,
					loading: false,
					error: error.message,
				}));
			}
		};

		fetchData();

		return () => controller.abort();
	}, [user, request.retry]);

	const { income, expense } = records;

	// Calculate financial totals
	const incGrandTotal = calculateTotal(income);
	const expGrandTotal = calculateTotal(expense);

	const balance = incGrandTotal - expGrandTotal;

	const spendingPercentage = incGrandTotal > 0 ? (expGrandTotal / incGrandTotal) * 100 : null;

	const savingsPercentage = incGrandTotal > 0 ? (balance / incGrandTotal) * 100 : null;

	// Scale comparison bars relative to the largest total
	const largestTotal = Math.max(incGrandTotal, expGrandTotal, 1);

	const incomeBarWidth = Math.max(0, (incGrandTotal / largestTotal) * 100);

	const expenseBarWidth = Math.max(0, (expGrandTotal / largestTotal) * 100);

	return (
		<section>
			<div className='summary-container'>
				{/* Page Heading */}
				<div className='finance-display-heading'>
					<span className='finance-eyebrow'>Financial Overview</span>

					<h1>Summary</h1>

					<p>Get a clearer picture of your financial health.</p>
				</div>

				{!user ? (
					<div className='summary-card summary-status'>
						Please log in to view your financial summary.
					</div>
				) : request.loading ? (
					<div className='summary-card summary-status' role='status'>
						<span className='summary-spinner' />
						Loading your financial summary...
					</div>
				) : request.error ? (
					<div className='summary-card summary-status' role='alert'>
						<p>{request.error}</p>

						<button
							type='button'
							className='summary-view-button'
							onClick={() =>
								setRequest((previous) => ({
									...previous,
									loading: true,
									error: null,
									retry: previous.retry + 1,
								}))
							}
						>
							Try Again
						</button>
					</div>
				) : (
					<>
						{/* Financial Overview Cards */}
						<div className='summary-overview'>
							<div className='summary-card summary-stat income'>
								<div className='summary-stat-heading'>
									<span>Total Income</span>

									<span className='material-symbols-outlined' aria-hidden='true'>
										trending_up
									</span>
								</div>

								<strong className='summary-stat-value'>{formatCurrency(incGrandTotal)}</strong>

								<span className='summary-stat-caption'>{income.length} income records</span>
							</div>

							<div className='summary-card summary-stat expense'>
								<div className='summary-stat-heading'>
									<span>Total Expenses</span>

									<span className='material-symbols-outlined' aria-hidden='true'>
										trending_down
									</span>
								</div>

								<strong className='summary-stat-value'>{formatCurrency(expGrandTotal)}</strong>

								<span className='summary-stat-caption'>{expense.length} expense records</span>
							</div>

							<div className={`summary-card summary-stat balance ${balance < 0 ? "negative" : ""}`}>
								<div className='summary-stat-heading'>
									<span>Net Balance</span>

									<span className='material-symbols-outlined' aria-hidden='true'>
										account_balance_wallet
									</span>
								</div>

								<strong className='summary-stat-value'>{formatCurrency(balance)}</strong>

								<span className='summary-stat-caption'>
									{balance < 0 ? "Expenses exceed income" : "Income minus expenses"}
								</span>
							</div>
						</div>

						{/* Category Breakdowns */}
						<div className='summary-breakdowns'>
							<CategoryBreakdown
								title='Income Breakdown'
								records={income}
								total={incGrandTotal}
								type='income'
							/>

							<CategoryBreakdown
								title='Expense Breakdown'
								records={expense}
								total={expGrandTotal}
								type='expense'
							/>
						</div>

						{/* Income vs Expenses */}
						<div className='summary-card summary-comparison'>
							<h2>Income vs. Expenses</h2>

							<p className='summary-card-description'>Compare your total income and spending.</p>

							<div className='summary-comparison-row income'>
								<div className='summary-category-heading'>
									<span>Income</span>

									<strong>{formatCurrency(incGrandTotal)}</strong>
								</div>

								<div className='summary-progress-track'>
									<div
										className='summary-progress-fill'
										style={{
											width: `${incomeBarWidth}%`,
										}}
									/>
								</div>
							</div>

							<div className='summary-comparison-row expense'>
								<div className='summary-category-heading'>
									<span>Expenses</span>

									<strong>{formatCurrency(expGrandTotal)}</strong>
								</div>

								<div className='summary-progress-track'>
									<div
										className='summary-progress-fill'
										style={{
											width: `${expenseBarWidth}%`,
										}}
									/>
								</div>
							</div>

							<div className='summary-comparison-stats'>
								<div>
									<span>Income Spent</span>

									<strong>
										{spendingPercentage !== null ? `${spendingPercentage.toFixed(1)}%` : "N/A"}
									</strong>
								</div>

								<div>
									<span>Income Remaining</span>

									<strong className={balance < 0 ? "negative" : ""}>
										{savingsPercentage !== null ? `${savingsPercentage.toFixed(1)}%` : "N/A"}
									</strong>
								</div>
							</div>
						</div>

						{/* Transaction Tables */}
						<div className='summary-tables'>
							<SummaryTable title='Income Records' records={income} type='income' />

							<SummaryTable title='Expense Records' records={expense} type='expense' />
						</div>
					</>
				)}
			</div>
		</section>
	);
}

export default Summary;
