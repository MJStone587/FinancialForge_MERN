import { useState } from "react";
import { Link } from "react-router-dom";

function Signup() {
	// state managment and variables
	const [firstName, setFirstName] = useState("");
	const [lastName, setLastName] = useState("");
	const [email, setEmail] = useState("");
	const [visiblePass, setVisiblePass] = useState(true);
	const [isVisible, setVisible] = useState(false);
	const [password, setPassword] = useState("");
	const [error, setError] = useState("");
	const [success, setSuccess] = useState("");
	const [emptyFields, setEmptyFields] = useState([]);
	const labelFirstName = "First Name";
	const labelLastName = "Last Name";
	const labelEmail = "Email";
	const labelPassword = "Password";

	// form submission handler
	const submitHandler = async (e) => {
		e.preventDefault();
		// create user object from input
		const user = {
			firstName,
			lastName,
			email,
			password,
		};
		// send post request to server with user object
		const response = await fetch("https://financialforge-mern.onrender.com/catalog/user/create", {
			method: "POST",
			body: JSON.stringify(user),
			headers: { "Content-Type": "application/json" },
		});

		const json = await response.json();
		// handle response failure or success and act accordingly
		if (!response.ok) {
			setError(json.error);
			setSuccess(null);
			setEmptyFields(json.emptyFields);
		} else if (response.ok) {
			setFirstName("");
			setLastName("");
			setEmail("");
			setPassword("");
			setEmptyFields([]);
			setError(null);
			setSuccess(json.success);
		}
	};

	const eyeClickHandler = () => {
		setVisiblePass(!visiblePass);
		setVisible(!isVisible);
	};

	return (
		<section>
			<div className='signup-container'>
				<div className='signup-card'>
					<div className='signup-card-form'>
						<div className='form-title'>
							<h2>Create Your Account</h2>
							<p>Start forging your financial future</p>
						</div>
						<form className='signup-form' onSubmit={submitHandler}>
							<input
								type='text'
								placeholder='First Name'
								aria-label={labelFirstName}
								value={firstName}
								onChange={(e) => setFirstName(e.target.value)}
								className={`firstName ${emptyFields.includes("email") ? "error" : ""}`}
							/>
							<input
								type='text'
								placeholder='Last Name'
								aria-label={labelLastName}
								value={lastName}
								onChange={(e) => setLastName(e.target.value)}
								className={`lastName ${emptyFields.includes("email") ? "error" : ""}`}
							/>
							<input
								type='email'
								placeholder='Email'
								aria-label={labelEmail}
								value={email}
								onChange={(e) => setEmail(e.target.value)}
								className={`email ${emptyFields.includes("email") ? "error" : ""}`}
							/>
							<div className='signup-password-div'>
								<input
									type={visiblePass ? "password" : "text"}
									placeholder='Password'
									aria-label={labelPassword}
									value={password}
									onChange={(e) => setPassword(e.target.value)}
									className={`password-input ${emptyFields.includes("password") ? "error" : ""}`}
								/>
								<button
									className='material-symbols-outlined passwordEye'
									onClick={eyeClickHandler}
									aria-label={visiblePass ? "Show password" : "Hide password"}
								>
									{isVisible ? "visibility_off" : "visibility"}
								</button>
							</div>
							<button type='submit' className='submitBtn'>
								SIGN UP
							</button>
							{error && <p className='error-message'>{error}</p>}
							{success && <p className='success-message'>{success}</p>}
						</form>
					</div>
					<div className='signup-text-container'>
						<div className='signup-text-title'>
							<h2>Forge Your Financial Future</h2>
						</div>
						<div className='signup-text-list'>
							<ul className='signup-text-list'>
								<li>Track your income</li>
								<li>Organize your expense</li>
								<li>Understand your spending</li>
							</ul>
						</div>
						<div className='signup-text-login'>
							<p>Already have an account?</p>
							<Link to='/login'>Login</Link>
						</div>
					</div>
				</div>
			</div>
		</section>
	);
}

export default Signup;
