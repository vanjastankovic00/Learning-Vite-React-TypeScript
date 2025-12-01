import Alert from "./components/Alert";
import Button from "./components/Button";
import ListGroup from "./components/ListGroup";
import Like from "./components/Like";
import Form from "./components/Form";
import ExpenseList from "./expense-tracker/components/ExpenseList";
import { useEffect, useState } from "react";
import ExpanceFilter from "./expense-tracker/components/ExpanceFilter";
import ExpenseForm from "./expense-tracker/components/ExpenseForm";
import categories from "./expense-tracker/components/categories";
import ProductList from "./components/ProductList";
import axios, { AxiosError, CanceledError } from "axios";


interface User {
  id: number;
  name: string;
}

function App(){

  const [kategorija, setKategorija] = useState("");

  const [users, setUsers] = useState<User[]>([]);

  const [error, setError] = useState("");

  const [isLoading, setLoading] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    setLoading(true);
    axios.get<User[]>("https://jsonplaceholder.typicode.com/users", {signal: controller.signal})
      .then((res) => {
        setUsers(res.data);
        setLoading(false); 
      })
      .catch((err) => {
        if (err instanceof CanceledError) return;
        setError(err.message);
        setLoading(false);
      });

    return() => controller.abort();
  }, []);

  const [selectedCategory, setSelectedCategory] = useState("");

  const [expenses, setExpenses] = useState([
    {id: 1, description: "aaa", amount: 10, category: "Utilities"},
    {id: 2, description: "bbb", amount: 10, category: "Utilities"},
    {id: 3, description: "ccc", amount: 10, category: "Utilities"},
    {id: 4, description: "ddd", amount: 10, category: "Utilities"}
  ]);
  let items = ["New York", "San Francisco", "Tokyo", "London", "Paris"];
  const handleSelectItem = (item: string) => {
    console.log(item);
  }

  const visableExpenses = selectedCategory ? expenses.filter(e => e.category === selectedCategory) : expenses;

  const deleteUser = (user: User) => {
    const originalUsers = [...users]
    setUsers(users.filter(u => u.id !== user.id));
    axios.delete("https://jsonplaceholder.typicode.com/users/" + user.id)
      .catch(err => {
        setError(err.message);
        setUsers(originalUsers);
      })
    
  }

  const addUser = () => {
    const originalUsers = [...users]
    const newUser = {id:0, name: "Vanja"};
    setUsers([...users, newUser]);

    axios.post("https://jsonplaceholder.typicode.com/users", newUser)
      .then(res => setUsers([res.data, ...users]))
      .catch(err => {
        setError(err.message);
        setUsers(originalUsers);
      });
  }

  const updateUser = (user: User) =>{
    const originalUsers = [...users];
    const updatedUser = {...user, name:user.name + "!"};
    setUsers(users.map(u => u.id === user.id ? updatedUser : u))

    axios.patch("https://jsonplaceholder.typicode.com/users/" + user.id, updatedUser)
      .catch(err => {
        setError(err.message);
        setUsers(originalUsers);
      })
  }

  return <div>
    <ListGroup items={items} heading="Cities" onSelectItem={handleSelectItem}></ListGroup>
    <Alert> Hello <span>World</span></Alert>
    <Button onClick={() => console.log("Clicked")}>My Button</Button>
    <Like onClick={() => console.log("Clicked!")}></Like>
    <Form></Form>
    <div className="mb-5">
      <ExpenseForm onSubmit={expense => setExpenses([...expenses, { ... expense, id: expenses.length + 1}])}></ExpenseForm>
    </div>
    <div className="mb-3">
      <ExpanceFilter onSelectCategory={category => setSelectedCategory(category)}></ExpanceFilter>
    </div>
    <ExpenseList expenses={visableExpenses} onDelete={(id) => setExpenses(expenses.filter(e => e.id !== id))}></ExpenseList>
    <select className="form-select" onChange={(event) => setKategorija(event.target.value)}>
      <option value=""></option>
      <option value="Clothing">Clothing</option>
      <option value="Household">Household</option>
    </select>
    <ProductList category= {kategorija}></ProductList>

    {error && <p className="text-danger">{error}</p>}
    {isLoading && <div className="spinner-border"></div>}
    <button className="btn btn-primary mb-3" onClick={() => addUser()}>Add</button>
    <ul className = "list-group">
      {users.map(user => <li key = {user.id} className="list-group-item d-flex justify-content-between">{user.name}
        <div>
          <button className="btn btn-outline-secondary mx-1" onClick={() => updateUser(user)}>Update</button>
          <button className="btn btn-outline-danger" onClick={() => deleteUser(user)}>Delete</button>
        </div>
      </li>)}
    </ul>
    </div>;
}

export default App;