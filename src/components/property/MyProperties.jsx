import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchMyProperties, } from "../../features/properties/myPropertiesSlice";
import PropertyCard from "./PropertyCard";
import { Link } from "react-router-dom";

export default function MyProperties() {

  const dispatch = useDispatch();
    const {
        properties,
        loading,
        error
    } = useSelector((state)=> state.myProperties);
    
    useEffect(()=>{
        dispatch(fetchMyProperties());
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
            
            <div className="max-w-6xl mx-auto px-4 grid gap-6 grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                {properties.map((property) => (
                    <PropertyCard key={property.id} property={property} />
                ))}

                    <button className="col-span-full bg-rose-500 text-white py-3 rounded-lg hover:bg-rose-600 transition">
                        <Link to="/addproperty" className="block">
                        Ajouter un nouveau logement
                        </Link>
                    
                </button>
                
                
            </div>
        </div>
    )
}
