// src/components/register/RegisterClient.jsx

import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { registerUser } from '../../features/auth/authSlice';

export default function RegisterClient() {

  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { loading, error } = useSelector((s) => s.auth);

  const [form, setForm] = useState({
    first_name: '',
    last_name: '',
    email: '',
    password: ''
  });


  const set = (field) => (e) => {
    setForm({
      ...form,
      [field]: e.target.value
    });
  };


  const handleSubmit = async (e) => {
    e.preventDefault();

    const res = await dispatch(
      registerUser({
        ...form,
        role: 'client'
      })
    );

    if (registerUser.fulfilled.match(res)) {
      navigate('/verify-email-sent', { state: { email: form.email } });
    }
  };


  return (

    <div className="
      min-h-screen 
      flex 
      items-center 
      justify-center 
      bg-gradient-to-br 
      from-blue-50 
      via-white 
      to-indigo-50
      px-4
    ">


      <div className="
        w-full 
        max-w-md 
        bg-white 
        rounded-3xl 
        shadow-xl 
        p-8
        border
        border-gray-100
      ">


        <Link
          to="/register"
          className="
            text-sm
            text-gray-500
            hover:text-blue-600
            flex
            items-center
            gap-2
            mb-6
          "
        >
          ← Retour
        </Link>



        <h1 className="
          text-2xl
          font-bold
          text-gray-900
          mb-2
        ">
          Créer un compte voyageur
        </h1>


        <p className="
          text-gray-500
          text-sm
          mb-6
        ">
          Rapide et gratuit
        </p>



        {
          error && (
            <div className="
              bg-red-50
              text-red-600
              text-sm
              rounded-xl
              p-3
              mb-5
            ">
              {error}
            </div>
          )
        }



        <form
          onSubmit={handleSubmit}
          className="space-y-4"
        >


          <div className="
            grid
            grid-cols-1
            sm:grid-cols-2
            gap-3
          ">

            <input
              className="
                w-full
                px-4
                py-3
                rounded-xl
                border
                border-gray-200
                focus:outline-none
                focus:ring-2
                focus:ring-blue-500
              "
              placeholder="Prénom"
              required
              value={form.first_name}
              onChange={set('first_name')}
            />


            <input
              className="
                w-full
                px-4
                py-3
                rounded-xl
                border
                border-gray-200
                focus:outline-none
                focus:ring-2
                focus:ring-blue-500
              "
              placeholder="Nom"
              required
              value={form.last_name}
              onChange={set('last_name')}
            />

          </div>



          <input
            className="
              w-full
              px-4
              py-3
              rounded-xl
              border
              border-gray-200
              focus:outline-none
              focus:ring-2
              focus:ring-blue-500
            "
            type="email"
            placeholder="Email"
            required
            value={form.email}
            onChange={set('email')}
          />



          <input
            className="
              w-full
              px-4
              py-3
              rounded-xl
              border
              border-gray-200
              focus:outline-none
              focus:ring-2
              focus:ring-blue-500
            "
            type="password"
            placeholder="Mot de passe"
            required
            value={form.password}
            onChange={set('password')}
          />
          <input
            className="
              w-full
              px-4
              py-3
              rounded-xl
              border
              border-gray-200
              focus:outline-none
              focus:ring-2
              focus:ring-blue-500
            "
            type="tel"
            placeholder="Numéro de téléphone"
            required
            value={form.phone}
            onChange={set('phone')}
          />



          <button
            type="submit"
            disabled={loading}
            className="
              w-full
              py-3
              rounded-xl
              bg-blue-600
              text-white
              font-semibold
              hover:bg-blue-700
              transition
              duration-300
              disabled:opacity-50
            "
          >
            {
              loading
              ? "Création..."
              : "Créer mon compte"
            }
          </button>


        </form>



        <p className="
          text-center
          text-sm
          text-gray-500
          mt-6
        ">

          Déjà un compte ?

          <Link
            to="/login"
            className="
              ml-1
              text-blue-600
              font-medium
              hover:underline
            "
          >
            Se connecter
          </Link>

        </p>


      </div>


    </div>
  );
}
