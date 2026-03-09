export interface Product {
    id: number | string;
    name: string;
    image: string;
    price: number;
    oldPrice: number;
    slug: string;
}

export interface Category {
    id: string;
    name: string;
    icon?: string;
}

export interface FilterCriteria {
    socket?: string;
}

export interface ModalProps {
    activeCategory: Category | null;
    filterCriteria: FilterCriteria;
    onClose: () => void;
    onSelect: (product: Product) => void;
}