import { useAuthContext } from "../hooks/useAuthContext";
import { Link } from "react-router-dom";
import Nav from "react-bootstrap/Nav";

const Home = () => {
	const { user } = useAuthContext();

	return (
		<>
			{!user && (
				<section className='home'>
					<div className='home-col1'>
						<h1 className='home-title'>Forge Your Financial Future</h1>
						<div>
							<h2 className='home-intro'>Forge a Clearer Picture of Your Finances</h2>
							<p className='home-description'>
								Track income, organize expenses, and see where your money is going—all in one place.
							</p>
						</div>
						<div className='home-actions'>
							<Nav.Link as={Link} to='/signup'>
								Get Started
							</Nav.Link>
							<Nav.Link as={Link} to='/login'>
								Log In
							</Nav.Link>
						</div>
						<ul className='home-features'>
							<li className='span1'>Track Income</li>
							<li className='span2'>Organize Expenses</li>
							<li className='span3'>View Financial Summaries</li>
						</ul>
					</div>

					<div className='home-col2'>
						<div className='finance-preview'>
							<div className='preview-balance'>
								<span>Monthly Balance</span>
								<strong>$4,992.16</strong>
							</div>

							<div className='preview-breakdown'>
								<div className='preview-row'>
									<span>Income</span>
									<span>$6,294.39</span>
								</div>

								<div className='preview-row'>
									<span>Expenses</span>
									<span>$1,302.23</span>
								</div>
							</div>
							<div className='spending-breakdown-title'>
								<span>Spending Breakdown</span>
							</div>
							<div className='spending-breakdown'>
								<span>Housing</span>
								<span>$650</span>

								<span>Food</span>
								<span>$285</span>

								<span>Transportation</span>
								<span>$210</span>

								<span>Entertainment</span>
								<span>$157</span>
							</div>
						</div>
					</div>
				</section>
			)}
			{user && (
				<section className='home'>
					<div className='home-container-intro'>
						<div className='home-welcome'>
							<h1>Welcome to the Forge, {user.name}!</h1>
							<p>Access your income, expenses, and summary</p>
						</div>
						<div className='home-nav'>
							<Nav>
								<Nav.Item>
									<Nav.Link as={Link} to='/income'>
										Income
									</Nav.Link>
								</Nav.Item>
								<Nav.Item>
									<Nav.Link as={Link} to='/expense'>
										Expense
									</Nav.Link>
								</Nav.Item>
								<Nav.Item>
									<Nav.Link as={Link} to='/summary'>
										Summary
									</Nav.Link>
								</Nav.Item>
							</Nav>
						</div>
					</div>
				</section>
			)}
		</>
	);
};

export default Home;
