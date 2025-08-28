import { Link } from "react-router-dom";

const Breadcrumb = ({ pageName }) => {
  return (
    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <h2 className="text-title-md2 font-semibold text-gray-300 dark:text-white">
        {pageName}
      </h2>

      <nav>
        <ol className="flex items-center gap-2">
          <li>
            <Link className="font-medium text-gray-400" to="/">
              Dashboard /
            </Link>
          </li>
          <li className="font-medium text-primary text-gray-400">{pageName}</li>
        </ol>
      </nav>
    </div>
  );
};

export default Breadcrumb;
