import useFetch from '../hooks/useFetch'
import Spinner from './Spinner'

export default function PostList() {
  const url = 'https://httpbin.org/delay/2?query=abcd'
  const { data, loading, error, retry } = useFetch(url)

  return (
    <div className="p-4 bg-white rounded shadow">
      <h3 className="text-lg font-semibold mb-2">PostList (httpbin demo)</h3>
      {loading && <div className="flex items-center gap-2"><Spinner /> Loading...</div>}
      {error && (
        <div className="text-red-600">
          Error: {String(error.message)} <button className="ml-2 underline" onClick={retry}>Retry</button>
        </div>
      )}
      {data && (
        <div className="text-sm">
          <div><strong>URL:</strong> {data.url}</div>
          <div><strong>Args:</strong> {JSON.stringify(data.args)}</div>
        </div>
      )}
    </div>
  )
}







// // src/components/PostList.jsx
// import useFetch from "../hooks/useFetch";

// export default function PostList() {
//   const { data, loading, error, retry } = useFetch("https://jsonplaceholder.typicode.com/posts");

//   if (loading) return <p className="text-blue-600 text-center mt-4">Loading posts...</p>;

//   if (error)
//     return (
//       <div className="text-center text-red-600 mt-4">
//         <p>Error: {error.message}</p>
//         <button
//           onClick={retry}
//           className="mt-2 px-4 py-1 bg-red-500 text-white rounded hover:bg-red-600"
//         >
//           Retry
//         </button>
//       </div>
//     );

//   return (
//     <div className="p-4">
//       <h2 className="text-2xl font-bold mb-4 text-gray-800">Post Titles</h2>
//       <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
//         {data.slice(0, 15).map((post) => (
//           <li
//             key={post.id}
//             className="p-4 border rounded-lg shadow hover:bg-gray-50 transition"
//           >
//             <h3 className="font-semibold text-gray-700">{post.title}</h3>
//           </li>
//         ))}
//       </ul>
//     </div>
//   );
// }
