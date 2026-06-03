type CategoryHeaderProps = {
    name: string;
    description?: string;
};

export default function CategoryHeader({ name, description }: CategoryHeaderProps) {
    return (
        <div className="flex flex-col items-center text-center">
            <h1 className="text-4xl md:text-5xl font-serif text-stone-800 mb-3 tracking-wide leading-tight">
                {name}
            </h1>
        </div>
    );
}