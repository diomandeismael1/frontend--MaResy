function Dashboard() {
  return (
    <div className="p-8">

      <h1 className="text-4xl font-bold mb-8">
        Dashboard
      </h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

        <div className="bg-white shadow-md p-6 rounded-2xl">
          <h2 className="text-2xl font-bold">12</h2>
          <p>Réservations</p>
        </div>

        <div className="bg-white shadow-md p-6 rounded-2xl">
          <h2 className="text-2xl font-bold">5</h2>
          <p>Résidences</p>
        </div>

        <div className="bg-white shadow-md p-6 rounded-2xl">
          <h2 className="text-2xl font-bold">250K</h2>
          <p>Revenus</p>
        </div>

      </div>

    </div>
  );
}

export default Dashboard;