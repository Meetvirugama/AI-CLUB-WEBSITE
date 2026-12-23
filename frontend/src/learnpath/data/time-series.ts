import { Course } from "../lib/types";

const course: Course = {
  id: "time-series",
  label: "Time Series Analysis & Forecasting",
  icon: "📊",
  color: "var(--lp-time-series)",
  colorDark: "var(--lp-time-series)",
  colorLight: "color-mix(in srgb, var(--lp-time-series) 12%, transparent)",
  totalDays: 3,
  phases: [
    {
      id: "ts-p1",
      title: "Foundations",
      days: [{
        id: "ts1",
        day: 1,
        title: "Building the Foundation of Time Series Analysis",
        topics: ["Time-series data", "Trend", "Seasonality", "Cyclicity", "Noise", "Resampling", "Missing data", "Stationarity", "ADF test", "ACF & PACF", "Seasonal decomposition"],
        tasks: [
          {
            id: "introduction",
            type: "video",
            label: "Introduction to Time Series",
            description: "Understand time-series data and how it is used for forecasting.",
            url: "https://www.mathewkanalytics.com/lessons/python-for-time-series/015-introduction-to-time-series/",
          },
          {
            id: "patterns",
            type: "video",
            label: "Trend, Seasonality, Cyclicity & Noise",
            description: "Learn to identify patterns and distinguish meaningful trends from random fluctuations.",
            url: "https://www.mathewkanalytics.com/lessons/python-for-time-series/016-trend-seasonality-cyclicity-and-noise/",
          },
          {
            id: "resampling",
            type: "video",
            label: "Resampling & Aggregation",
            description: "Learn to organise and summarise time-based data to uncover useful patterns.",
            url: "https://www.mathewkanalytics.com/lessons/python-for-time-series/017-resampling-and-aggregation-in-pandas/",
          },
          {
            id: "missing-data",
            type: "video",
            label: "Handling Missing Data",
            description: "Understand how to identify and handle missing values for reliable analysis.",
            url: "https://www.mathewkanalytics.com/lessons/python-for-time-series/018-handling-missing-data-in-time-series/",
          },
          {
            id: "stationarity",
            type: "video",
            label: "Stationarity & ADF Test",
            description: "Learn to check whether data has stable statistical properties, an important concept in forecasting.",
            url: "https://www.mathewkanalytics.com/lessons/python-for-time-series/019-stationarity-and-augmented-dickey-fuller-test/",
          },
          {
            id: "autocorrelation",
            type: "video",
            label: "Autocorrelation (ACF) & Partial Autocorrelation (PACF)",
            description: "Understand relationships between past observations and how they help in selecting forecasting models.",
            url: "https://www.mathewkanalytics.com/lessons/python-for-time-series/020-autocorrelation-and-partial-autocorrelation-acf-and-pacf/",
          },
          {
            id: "decomposition",
            type: "video",
            label: "Seasonal Decomposition",
            description: "Learn to break data into trend, seasonal and residual components.",
            url: "https://www.mathewkanalytics.com/lessons/python-for-time-series/021-seasonal-decomposition-in-python/",
          },
        ],
      }],
    },
    {
      id: "ts-p2",
      title: "Forecasting Models",
      days: [{
        id: "ts2",
        day: 2,
        title: "Forecasting Models & Techniques",
        topics: ["AR", "MA", "ARMA", "Seasonal ARIMA", "SARIMAX", "Exponential smoothing", "Holt-Winters", "Model diagnostics", "Residual analysis"],
        tasks: [
          {
            id: "ar-ma-arma",
            type: "video",
            label: "AR, MA & ARMA Models",
            description: "Learn how past observations and forecast errors can help predict future values.",
            url: "https://www.mathewkanalytics.com/lessons/python-for-time-series/022-autoregressive-and-moving-average-models-ar-ma-arma/",
          },
          {
            id: "sarimax",
            type: "video",
            label: "Seasonal ARIMA & SARIMAX",
            description: "Explore forecasting models that account for seasonality and external factors.",
            url: "https://www.mathewkanalytics.com/lessons/python-for-time-series/024-seasonal-arima-and-sarimax-in-python/",
          },
          {
            id: "smoothing",
            type: "video",
            label: "Exponential Smoothing & Holt-Winters",
            description: "Learn to forecast using recent observations, trends and seasonal patterns.",
            url: "https://www.mathewkanalytics.com/lessons/python-for-time-series/025-exponential-smoothing-and-holt-winters-in-python/",
          },
          {
            id: "diagnostics",
            type: "video",
            label: "Model Diagnostics & Residual Analysis",
            description: "Evaluate model performance and identify patterns in prediction errors.",
            url: "https://www.mathewkanalytics.com/lessons/python-for-time-series/026-model-diagnostics-and-residual-analysis-in-python/",
          },
        ],
      }],
    },
    {
      id: "ts-p3",
      title: "Machine Learning for Forecasting",
      days: [{
        id: "ts3",
        day: 3,
        title: "Feature Engineering & Machine Learning for Time Series Forecasting",
        topics: ["Lag features", "Rolling features", "Fourier terms", "Supervised learning", "Linear regression", "Regularization", "Random Forest", "XGBoost"],
        tasks: [
          {
            id: "lag-rolling",
            type: "video",
            label: "Lag and Rolling Features",
            description: "Using historical values and moving averages for forecasting.",
            url: "https://www.mathewkanalytics.com/lessons/python-for-time-series/027-lag-and-rolling-features-for-time-series-in-python/",
          },
          {
            id: "fourier",
            type: "video",
            label: "Encoding Seasonality Using Fourier Terms",
            description: "Capturing repeating seasonal patterns using mathematical features.",
            url: "https://www.mathewkanalytics.com/lessons/python-for-time-series/028-encoding-seasonality-with-fourier-terms/",
          },
          {
            id: "supervised-learning",
            type: "video",
            label: "Supervised Learning for Time Series",
            description: "Converting time series data into a supervised learning problem.",
            url: "https://www.mathewkanalytics.com/lessons/python-for-time-series/029-supervised-learning-setup-for-time-series-in-python/",
          },
          {
            id: "regression",
            type: "video",
            label: "Linear Regression & Regularization",
            description: "Applying regression models to forecasting and reducing overfitting.",
            url: "https://www.mathewkanalytics.com/lessons/python-for-time-series/030-linear-regression-and-regularization-for-forecasting/",
          },
          {
            id: "ensembles",
            type: "video",
            label: "Random Forest & XGBoost",
            description: "Exploring powerful ensemble machine learning models for forecasting.",
            url: "https://www.mathewkanalytics.com/lessons/python-for-time-series/031-random-forest-and-xgboost-for-time-series-forecasting/",
          },
        ],
      }],
    },
  ],
};

export default course;
