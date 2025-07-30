import React, {Component} from 'react';
import {Route, Redirect, Switch, Link} from 'react-router-dom';
import SetupCheck from "./SetupCheck";
import ExchangeOffice from "./ExchangeOffice";

class Home extends Component {

    render() {
        return (
            <div>
                <nav className="navbar navbar-expand-lg navbar-dark bg-dark">
                    <Link className={"navbar-brand"} to={"/"}> System Kantoru </Link>
                    <div id="navbarText">
                        <ul className="navbar-nav mr-auto">
                            <li className="nav-item">
                                <Link className={"nav-link"} to={"/"}> Kursy Walut </Link>
                            </li>
                            <li className="nav-item">
                                <Link className={"nav-link"} to={"/setup-check"}> Setup Check </Link>
                            </li>

                        </ul>
                    </div>
                </nav>
                <Switch>
                    <Route exact path="/" component={ExchangeOffice} />
                    <Route path="/setup-check" component={SetupCheck} />
                </Switch>
            </div>
        )
    }
}

export default Home;
