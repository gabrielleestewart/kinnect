import DogCard from "./DogCard";
import { Pet } from "@/libs/types";

export default function DogGrid({
  pets,
  favorites = [],
}: {
  pets: Pet[];
  favorites?: number[];
}) {
  if (!pets.length) {
    return (
      <div className="panel text-center">
        <h2>No dogs found</h2>
        <p>Try expanding your search criteria.</p>
      </div>
    );
  }

  return (
    <div className="dog-grid">
      {pets.map((pet) => (
        <DogCard
          key={`${pet.id}-${favorites.includes(pet.id)}`}
          pet={pet}
          initiallyFavorited={favorites.includes(pet.id)}
        />
      ))}
    </div>
  );
}