'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation'; // ✅ ADDED for navigation
import { supabase } from '@/supabaseClient';

// --- Icons ---
const EyeIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5 text-gray-500 hover:text-gray-700">
    <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 0 1 0-.634l3.14-3.14a1.012 1.012 0 1 1 1.431 1.43l-3.14 3.14a1.012 1.012 0 0 1-1.431-.634Z" />
    <path strokeLinecap="round" strokeLinejoin="round" d="M15.036 12.322a1.012 1.012 0 0 1 0-.634l3.14-3.14a1.012 1.012 0 1 1 1.431 1.43l-3.14 3.14a1.012 1.012 0 0 1-1.431-.634Z" />
    <path strokeLinecap="round" strokeLinejoin="round" d="M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
    <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
  </svg>
);
const EyeSlashIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5 text-gray-500 hover:text-gray-700">
    <path strokeLinecap="round" strokeLinejoin="round" d="M3.98 8.223A10.477 10.477 0 0 0 1.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0 1 12 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 0 1-4.293 5.774M6.228 6.228 3 3m3.228 3.228 3.65 3.65m7.894 7.894L21 21m-3.228-3.228-3.65-3.65m0 0a3 3 0 1 0-4.243-4.243m4.242 4.242L12 12" />
  </svg>
);
const UserIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5 text-gray-400">
    <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A1.5 1.5 0 0 1 18 21.75H6a1.5 1.5 0 0 1-1.499-1.632Z" />
  </svg>
);
const MailIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5 text-gray-400">
    <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 0 1-2.25 2.25h-15a2.25 2.25 0 0 1-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0 0 19.5 4.5h-15a2.25 2.25 0 0 0-2.25 2.25m19.5 0v.243a2.25 2.25 0 0 1-1.07 1.916l-7.5 4.615a2.25 2.25 0 0 1-2.36 0L3.32 8.91a2.25 2.25 0 0 1-1.07-1.916V6.75" />
  </svg>
);
const LockIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5 text-gray-400">
    <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 0 0-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 0 0 2.25-2.25v-6.75a2.25 2.25 0 0 0-2.25-2.25H6.75a2.25 2.25 0 0 0-2.25 2.25v6.75a2.25 2.25 0 0 0 2.25 2.25Z" />
  </svg>
);
const PhoneIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5 text-gray-400">
    <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 0 0 2.25-2.25v-1.372c0-.516-.211-.99-.55-1.352l-2.4-2.4a2.25 2.25 0 0 0-3.182 0l-1.909 1.909a.5.5 0 0 1-.707 0l-4.243-4.243a.5.5 0 0 1 0-.707l1.909-1.909a2.25 2.25 0 0 0 0-3.182l-2.4-2.4A2.25 2.25 0 0 0 6.75 2.25H4.5A2.25 2.25 0 0 0 2.25 4.5v2.25Z" />
  </svg>
);
const LocationIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5 text-gray-400">
    <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
    <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1 1 15 0Z" />
  </svg>
);

// Input Component
const InputField = ({ id, type, placeholder, value, onChange, required, minLength, startIcon, endIcon }) => (
  <div className="relative">
    {startIcon && <span className="absolute inset-y-0 left-0 flex items-center pl-3.5">{startIcon}</span>}
    <input
      id={id}
      name={id}
      type={type}
      placeholder={placeholder}
      required={required}
      minLength={minLength}
      className={`w-full p-3.5 ${startIcon ? 'pl-11' : 'pl-3.5'} ${endIcon ? 'pr-11' : 'pr-3.5'} bg-gray-50 border border-gray-300 text-gray-900 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500`}
      value={value}
      onChange={onChange}
    />
    {endIcon && <span className="absolute inset-y-0 right-0 flex items-center pr-3.5">{endIcon}</span>}
  </div>
);

// Select Component
const SelectField = ({ id, value, onChange, required, options, startIcon }) => (
  <div className="relative">
    {startIcon && <span className="absolute inset-y-0 left-0 flex items-center pl-3.5">{startIcon}</span>}
    <select
      id={id}
      name={id}
      required={required}
      className={`w-full p-3.5 ${startIcon ? 'pl-11' : 'pl-3.5'} bg-gray-50 border border-gray-300 text-gray-900 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${!value ? 'text-gray-500' : 'text-gray-900'}`}
      value={value}
      onChange={onChange}
    >
      <option value="" disabled>Select your purok</option>
      {options.map(option => (
        <option key={option.value} value={option.value} className="text-gray-900">{option.label}</option>
      ))}
    </select>
  </div>
);

const purokOptions = [
  { value: 'Purok 1', label: 'Purok 1' },
  { value: 'Purok 2', label: 'Purok 2' },
  { value: 'Purok 3', label: 'Purok 3' },
  { value: 'Purok 4', label: 'Purok 4' },
  { value: 'Purok 5', label: 'Purok 5' },
  { value: 'Purok 6', label: 'Purok 6' },
  { value: 'Purok 7', label: 'Purok 7' },
  { value: 'Purok 8', label: 'Purok 8' },
  { value: 'Purok 9', label: 'Purok 9' },
  { value: 'Purok 10', label: 'Purok 10' },
];

export default function AuthForm() {
  const router = useRouter(); // ✅ Added router
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [purok, setPurok] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleAuthAction = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');

    if (isSignUp && password !== confirmPassword) {
      setError('Passwords do not match. Please try again.');
      return;
    }

    if (isSignUp && !purok) {
      setError('Please select your Purok.');
      return;
    }

    setLoading(true);

    let response;
    if (isSignUp) {
      response = await supabase.auth.signUp({
        email,
        password,
        options: { data: { name, purok, mobile_number: mobileNumber } }
      });
    } else {
      response = await supabase.auth.signInWithPassword({ email, password });
    }

    setLoading(false);

    if (response.error) {
      setError(response.error.message);
    } else {
      if (isSignUp) {
        setMessage('Registration successful! Please check your email to confirm.');
        setEmail('');
        setPassword('');
        setName('');
        setPurok('');
        setMobileNumber('');
        setConfirmPassword('');
        setShowPassword(false);
        setShowConfirmPassword(false);
      } else {
        setMessage('Sign in successful! Redirecting...');

        // ✅ Role-based redirect logic
        const { user } = response.data;
        if (user) {
          const { data: userData, error: userError } = await supabase
            .from('users')
            .select('role')
            .eq('uid', user.id)
            .single();

          if (userError) {
            console.error(userError.message);
            setError('Failed to fetch user role.');
            return;
          }

          if (userData.role === 'resident') {
            router.push('/residents');
          } else if (userData.role === 'official') {
            router.push('/');
          } else if (userData.role === 'collector') {
            router.push('/collector');
          } else {
            router.push('/dashboard');
          }
        }
      }
    }
  };

  const toggleMode = () => {
    setIsSignUp(!isSignUp);
    setMessage('');
    setError('');
    setEmail('');
    setPassword('');
    setName('');
    setPurok('');
    setMobileNumber('');
    setConfirmPassword('');
    setShowPassword(false);
    setShowConfirmPassword(false);
  };

  return (
    <div className="flex items-center justify-center min-h-screen px-4 py-12 font-inter bg-gray-50">
      <div className="w-full max-w-md p-8 space-y-5 bg-white rounded-2xl shadow-xl">
        <div className="text-center">
          <p className="mt-2 text-gray-600">
            {isSignUp ? 'Create your resident account' : 'Welcome back!'}
          </p>
        </div>

        {message && (
          <div className="p-4 text-sm text-green-700 bg-green-100 rounded-lg">
            {message}
          </div>
        )}
        {error && (
          <div className="p-4 text-sm text-red-700 bg-red-100 rounded-lg">
            {error}
          </div>
        )}

        <form onSubmit={handleAuthAction} className="space-y-4">
          {isSignUp && (
            <>
              <InputField id="name" type="text" placeholder="Full Name" required value={name} onChange={(e) => setName(e.target.value)} startIcon={<UserIcon />} />
              <SelectField id="purok" required value={purok} onChange={(e) => setPurok(e.target.value)} options={purokOptions} startIcon={<LocationIcon />} />
              <InputField id="mobile" type="tel" placeholder="Mobile Number (09...)" required value={mobileNumber} onChange={(e) => setMobileNumber(e.target.value)} startIcon={<PhoneIcon />} />
            </>
          )}

          <InputField id="email" type="email" placeholder="Email Address" required value={email} onChange={(e) => setEmail(e.target.value)} startIcon={<MailIcon />} />

          <InputField
            id="password"
            type={showPassword ? 'text' : 'password'}
            placeholder="Password"
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            startIcon={<LockIcon />}
            endIcon={
              <button type="button" onClick={() => setShowPassword(!showPassword)} className="focus:outline-none">
                {showPassword ? <EyeSlashIcon /> : <EyeIcon />}
              </button>
            }
          />

          {isSignUp && (
            <InputField
              id="confirmPassword"
              type={showConfirmPassword ? 'text' : 'password'}
              placeholder="Confirm Password"
              required
              minLength={6}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              startIcon={<LockIcon />}
              endIcon={
                <button type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)} className="focus:outline-none">
                  {showConfirmPassword ? <EyeSlashIcon /> : <EyeIcon />}
                </button>
              }
            />
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full p-3 font-semibold text-white transition-colors bg-blue-600 rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:bg-gray-400 disabled:cursor-not-allowed"
          >
            {loading ? 'Processing...' : (isSignUp ? 'Create Account' : 'Sign In')}
          </button>
        </form>

        <p className="text-sm text-center text-gray-600">
          {isSignUp ? 'Already have an account?' : "Don't have an account?"}
          <button
            type="button"
            onClick={toggleMode}
            className="ml-1 font-semibold text-blue-600 transition-colors hover:text-blue-700 hover:underline"
          >
            {isSignUp ? 'Sign In' : 'Sign Up'}
          </button>
        </p>
      </div>
    </div>
  );
}
