// ./assets/js/components/Home.js

import React, {Component} from 'react';
import {Route, Redirect, Switch, Link} from 'react-router-dom';
import SetupCheck from "./SetupCheck";
import CurrencyExchange from "./CurrencyExchange";
import FunnyJoke from "./FunnyJoke";

class Home extends Component {

    render() {
        return (
            <div>
                <nav className="navbar navbar-expand-lg navbar-dark bg-dark">
                    <Link className={"navbar-brand"} to={"#"}> Kantor - Kursy walut </Link>
                    <div id="navbarText">
                        <ul className="navbar-nav mr-auto">
                            <li className="nav-item">
                                <Link className={"nav-link"} to={"/waluty"}> Kursy walut </Link>
                            </li>
                            <li className="nav-item">
                                <Link className={"nav-link"} to={"/smieszny-zart"}> Śmieszny Żart </Link>
                            </li>
                            {/* <li className="nav-item">
                                <Link className={"nav-link"} to={"/setup-check"}> Setup Check </Link>
                            </li> */}

                        </ul>
                    </div>
                </nav>
                <Switch>
                    <Redirect exact from="/" to="/waluty" />
                    <Route path="/waluty" component={CurrencyExchange} />
                    <Route path="/smieszny-zart" component={FunnyJoke} />
                    {/* <Route path="/setup-check" component={SetupCheck} /> */}
                </Switch>
            </div>
        )
    }
}

export default Home;
