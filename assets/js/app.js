import ReactDOM from 'react-dom';
import { BrowserRouter as Router } from 'react-router-dom';
import '../css/app.css';
import Dashboard from './components/Dashboard';
import HistoryView from './components/HistoryView';
import { Switch, Route } from 'react-router-dom';

const App = () => (
    <Router>
        <Switch>
            <Route exact path="/" component={Dashboard} />
            <Route path="/history/:currency" component={HistoryView} />
        </Switch>
    </Router>
);

ReactDOM.render(<App />, document.getElementById('root'));

