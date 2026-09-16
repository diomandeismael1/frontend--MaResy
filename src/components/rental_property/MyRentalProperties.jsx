// components/rental_property/MyRentalProperties.jsx

import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchMyRentalProperties, } from "../../features/properties/myRentalPropertiesSlice";
import RentalPropertyCard from "./../rental_property/RentalPropertyCard";
import { Link } from "react-router-dom";

export default function MyProperties() {
const dispatch = useDispatch();
    const {
        rentalProperties: properties = [],
        loading,
        error
    } = useSelector((state)=> state.myRentalProperties);    
    useEffect(()=>{
        dispatch(fetchMyRentalProperties());
    },[dispatch])
    return (
        <div className="min-h-screen bg-slate-50 py-8">
            <h1 className="text-3xl font-bold text-slate-800 mb-6 text-center">
                Mes Logements
            </h1>
            {loading && (
                <p className="text-center text-slate-500">Chargement de vos logements...</p>
            )}
            {error && (
                <p className="text-center text-red-500">{error}</p>
            )}
            {!loading && !error && properties.length === 0 && (
                <p className="text-center text-slate-500">Vous n'avez pas encore de logements.</p>
            )}
            
            <div className="max-w-6xl mx-auto px-4 grid gap-6 grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3">
                {properties.map((property) => (
                    <RentalPropertyCard key={property.id} property={property} />
                ))}

                    <button className="col-span-full bg-blue-500 text-white py-3 rounded-lg hover:bg-rose-600 transition">
                        <Link to="/add-monthly-property" className="block">
                        Ajouter un nouveau logement
                        </Link>
                    
                </button>
                
                
            </div>
        </div>
    )
}
