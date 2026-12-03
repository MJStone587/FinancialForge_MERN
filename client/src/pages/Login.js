import { useState } from "react";
import { Link } from "react-router-dom";
import { useLogin } from "../hooks/useLogin.js";

function Login() {
	const [email, setEmail] = useState("");
	const [password, setPassword] = useState("");
	const [visiblePass, setVisiblePass] = useState(false);
	const [isVisible, setIsVisible] = useState(false);
	const { login, error, success, emptyFields } = useLogin();
	const labelEmail = "Email";
	const labelPassword = "Password";

	const submitHandler = async (e) => {
		e.preventDefault();
		await login(email, password);
	};

	const eyeHandler = () => {
		setVisiblePass(!visiblePass);
		setIsVisible(!isVisible);
	};
	return (
		<section className='login-section'>
			<div className='login-card'>
				<div className='login-card-form'>
					<div className='form-intro'>
						<h4>Welcome Back!</h4>
						<p>Sign in to your account</p>
					</div>
					<form className='login-card-form' onSubmit={submitHandler}>
						<input
							type='email'
							aria-label={labelEmail}
							placeholder='Email'
							aria-required='true'
							id='login-email-input'
							value={email}
							onChange={(e) => setEmail(e.target.value)}
							className={emptyFields.includes("email") ? "error" : ""}
						/>
						<div className='loginForm-container'>
							<input
								type={visiblePass ? "text" : "password"}
								placeholder='Password'
								aria-label={labelPassword}
								aria-required='true'
								value={password}
								onChange={(e) => setPassword(e.target.value)}
								className={emptyFields.includes("password") ? "error" : " "}
							/>
							<button
								type='button'
								className='password-visibility-toggle'
								onClick={eyeHandler}
								aria-label={visiblePass ? "Hide password" : "Show password"}
								aria-pressed={visiblePass}
							>
								<span className='material-symbols-outlined'>
									{visiblePass ? "visibility_off" : "visibility"}
								</span>
							</button>
						</div>
						<button type='submit' className='submitBtn loginBtn'>
							Login
						</button>
						{error && <p className='error-message'>{error}</p>}
						{success && <p className='success-message'>{success}</p>}
					</form>
				</div>
				<div className='login-card-text'>
					<div className='text-title'>
						<h4>New to Financial Forge?</h4>
					</div>
					<div className='text-div-sample'>
						<h6>Try Financial Forge</h6>
						<p>
							<span>
								<strong>Email:</strong>
								samplelogin@fakemail.com
							</span>
							<br />
							<span>
								<strong>Password:</strong>
								Sample@password1
							</span>
						</p>
					</div>
					<div className='text-create-link'>
						<p>Don't have an account?</p>
						<Link to='/signup'>Create one </Link>
					</div>
				</div>
			</div>
		</section>
	);
}

export default Login;
