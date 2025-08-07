import { Badge } from "@/components/ui/badge";

interface Recipe {
  vegetarian?: boolean;
  vegan?: boolean;
  glutenFree?: boolean;
  dairyFree?: boolean;
  ketogenic?: boolean;
  paleo?: boolean;
  whole30?: boolean;
  lowCarb?: boolean;
  lowFat?: boolean;
  lowSodium?: boolean;
  sustainable?: boolean;
  cheap?: boolean;
  popular?: boolean;
  veryHealthy?: boolean;
  veryPopular?: boolean;
}

interface DietaryBadgesProps {
  recipe: Recipe;
  className?: string;
  showAll?: boolean;
}

export function DietaryBadges({ recipe, className = "", showAll = false }: DietaryBadgesProps) {
  const dietaryInfo = [
    { key: 'vegetarian', label: 'Vegetarian', icon: '🌱', color: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' },
    { key: 'vegan', label: 'Vegan', icon: '🌿', color: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' },
    { key: 'glutenFree', label: 'Gluten-Free', icon: '🌾', color: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200' },
    { key: 'dairyFree', label: 'Dairy-Free', icon: '🥛', color: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200' },
    { key: 'ketogenic', label: 'Keto', icon: '🥑', color: 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200' },
    { key: 'paleo', label: 'Paleo', icon: '🦴', color: 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200' },
    { key: 'whole30', label: 'Whole30', icon: '📅', color: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900 dark:text-indigo-200' },
    { key: 'lowCarb', label: 'Low Carb', icon: '🍞', color: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200' },
    { key: 'lowFat', label: 'Low Fat', icon: '🧈', color: 'bg-pink-100 text-pink-800 dark:bg-pink-900 dark:text-pink-200' },
    { key: 'lowSodium', label: 'Low Sodium', icon: '🧂', color: 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200' },
    { key: 'veryHealthy', label: 'Very Healthy', icon: '💚', color: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-200' },
    { key: 'sustainable', label: 'Sustainable', icon: '♻️', color: 'bg-teal-100 text-teal-800 dark:bg-teal-900 dark:text-teal-200' },
    { key: 'cheap', label: 'Budget-Friendly', icon: '💰', color: 'bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200' },
    { key: 'popular', label: 'Popular', icon: '⭐', color: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200' },
    { key: 'veryPopular', label: 'Very Popular', icon: '🌟', color: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200' }
  ];

  // Get badges that apply to this recipe
  const applicableBadges = dietaryInfo.filter(diet => recipe[diet.key as keyof Recipe]);

  if (applicableBadges.length === 0) {
    return null;
  }

  // If not showing all, limit to most important badges
  const badgesToShow = showAll ? applicableBadges : applicableBadges.slice(0, 4);

  return (
    <div className={`flex flex-wrap gap-2 ${className}`}>
      {badgesToShow.map((diet) => (
        <Badge
          key={diet.key}
          variant="secondary"
          className={`${diet.color} text-xs px-2 py-1 font-medium`}
        >
          <span className="mr-1">{diet.icon}</span>
          {diet.label}
        </Badge>
      ))}
      {!showAll && applicableBadges.length > 4 && (
        <Badge variant="outline" className="text-xs">
          +{applicableBadges.length - 4} more
        </Badge>
      )}
    </div>
  );
}

// Helper function to get dietary restriction count
export function getDietaryCount(recipe: Recipe): number {
  const dietaryKeys = [
    'vegetarian', 'vegan', 'glutenFree', 'dairyFree', 'ketogenic', 
    'paleo', 'whole30', 'lowCarb', 'lowFat', 'lowSodium', 
    'veryHealthy', 'sustainable', 'cheap', 'popular', 'veryPopular'
  ];
  
  return dietaryKeys.filter(key => recipe[key as keyof Recipe]).length;
}

// Helper function to check if recipe meets specific dietary needs
export function meetsDietaryNeeds(recipe: Recipe, requirements: string[]): boolean {
  return requirements.every(req => recipe[req as keyof Recipe] === true);
}