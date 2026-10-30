import TripForm from '../TripForm';

export default function NewTripPage() {
  return (
    <div className="space-y-4">
      <h1 className="text-xl">New trip</h1>
      <TripForm />
    </div>
  );
}