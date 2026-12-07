export const COLLECTIONS = {
    articles: { label: "บทความ", nav: "บทความ" },
    courses: { label: "หลักสูตร", nav: "Courses" },
    books: { label: "หนังสือ", nav: "Book" },
    news: { label: "ข่าว", nav: "ข่าว" },
    gallery: { label: "แกลเลอรี", nav: "Gallery" },
};
export function isCollection(value) {
    return value in COLLECTIONS;
}
