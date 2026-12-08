import { Course } from "../lib/types";

const course: Course = {
  "id": "ml-core",
  "label": "ML — Core",
  "icon": "🧠",
  "color": "oklch(0.50 0.14 145)",
  "colorDark": "oklch(0.37 0.12 145)",
  "colorLight": "oklch(0.93 0.05 145)",
  "totalDays": 32,
  "phases": [
    {
      "id": "mlc-p1",
      "title": "Week 1 — Foundations, statistics and leakage (10–13 hours)",
      "days": [
        {
          "id": "mlc1",
          "day": 1,
          "title": "Readiness, Python and reproducibility",
          "topics": [
            "Python",
            "NumPy",
            "Pandas",
            "Git"
          ],
          "tasks": [
            {
              "id": "learn",
              "type": "paper",
              "label": "Core lesson",
              "url": "https://www.kaggle.com/learn/python",
              "description": "Kaggle Python: functions, lists and errors; then practise with NumPy and Pandas."
            },
            {
              "id": "build",
              "type": "hands_on",
              "label": "Build & verify",
              "description": "• Create a repo and virtual environment; ignore secrets and data.\n• Load a public or synthetic customer CSV; inspect types, missing values and duplicate IDs.\n• Save setup and dataset provenance in README.md; verify a fresh run."
            }
          ]
        },
        {
          "id": "mlc2",
          "day": 2,
          "title": "Math for ML",
          "topics": [
            "Vectors",
            "matrices",
            "derivatives",
            "gradient descent"
          ],
          "tasks": [
            {
              "id": "learn",
              "type": "paper",
              "label": "Core lesson",
              "url": "https://www.3blue1brown.com/topics/linear-algebra",
              "description": "3Blue1Brown: vectors, matrix multiplication and dot products."
            },
            {
              "id": "build",
              "type": "hands_on",
              "label": "Build & verify",
              "description": "• Implement dot product and matrix multiplication with NumPy; check dimensions.\n• Numerically check a derivative of squared error; plot a quadratic and gradient steps.\n• Save math_basics.py; verify numeric and analytic results agree."
            }
          ]
        },
        {
          "id": "mlc3",
          "day": 3,
          "title": "Statistics and probability",
          "topics": [
            "Distributions",
            "expectation",
            "variance",
            "Bayes",
            "sampling"
          ],
          "tasks": [
            {
              "id": "learn",
              "type": "video",
              "label": "Core lesson",
              "url": "https://www.youtube.com/playlist?list=PLblh5JKOoLUK0FLuzwntyYI10UQFUhsY9",
              "description": "StatQuest: mean, variance, distributions and Bayes theorem."
            },
            {
              "id": "build",
              "type": "hands_on",
              "label": "Build & verify",
              "description": "• Simulate Bernoulli and normal samples; compare estimates across sample sizes.\n• Compute conditional probability and an elementary confidence interval; explain sampling bias and correlation versus causation.\n• Save stats.ipynb with a reproducible seed."
            }
          ]
        },
        {
          "id": "mlc4",
          "day": 4,
          "title": "EDA and data splits",
          "topics": [
            "EDA",
            "leakage",
            "stratification",
            "data validation"
          ],
          "tasks": [
            {
              "id": "learn",
              "type": "paper",
              "label": "Core lesson",
              "url": "https://scikit-learn.org/stable/common_pitfalls.html",
              "description": "Scikit-learn: inconsistent preprocessing and data leakage."
            },
            {
              "id": "build",
              "type": "hands_on",
              "label": "Build & verify",
              "description": "• Define a prediction target and prediction time; remove post-outcome features.\n• Split data before fitting transformations; use a group/time split if customers repeat or records are temporal.\n• Explore only training data and document schema, missingness, imbalance and a fixed test set."
            }
          ]
        }
      ]
    },
    {
      "id": "mlc-p2",
      "title": "Week 2 — Regression, regularization and pipelines (10–13 hours)",
      "days": [
        {
          "id": "mlc5",
          "day": 5,
          "title": "Linear regression",
          "topics": [
            "Least squares",
            "gradient descent",
            "MAE",
            "RMSE"
          ],
          "tasks": [
            {
              "id": "learn",
              "type": "paper",
              "label": "Core lesson",
              "url": "https://www.coursera.org/learn/machine-learning",
              "description": "Andrew Ng: linear regression and cost function lessons."
            },
            {
              "id": "build",
              "type": "hands_on",
              "label": "Build & verify",
              "description": "• Implement linear regression on synthetic data using NumPy; compare to sklearn.\n• Use a dummy regressor baseline and report MAE/RMSE on validation data.\n• Save models/linear.py; verify gradient descent reduces loss under a suitable step size."
            }
          ]
        },
        {
          "id": "mlc6",
          "day": 6,
          "title": "Logistic regression",
          "topics": [
            "Sigmoid",
            "cross entropy",
            "classification",
            "regularization"
          ],
          "tasks": [
            {
              "id": "learn",
              "type": "paper",
              "label": "Core lesson",
              "url": "https://www.coursera.org/learn/machine-learning",
              "description": "Andrew Ng: classification and logistic regression sections."
            },
            {
              "id": "build",
              "type": "hands_on",
              "label": "Build & verify",
              "description": "• Implement sigmoid and binary cross-entropy stably; fit sklearn logistic regression on customer data.\n• Compare against DummyClassifier; record validation precision and recall.\n• Save models/logistic.py; explain predicted probability versus decision threshold."
            }
          ]
        },
        {
          "id": "mlc7",
          "day": 7,
          "title": "Regularization and bias-variance",
          "topics": [
            "L1",
            "L2",
            "ElasticNet",
            "learning curves"
          ],
          "tasks": [
            {
              "id": "learn",
              "type": "video",
              "label": "Core lesson",
              "url": "https://www.youtube.com/playlist?list=PLblh5JKOoLUICTaGLRoHQDuF_7q2GfuJF",
              "description": "StatQuest: bias and variance, ridge and lasso."
            },
            {
              "id": "build",
              "type": "hands_on",
              "label": "Build & verify",
              "description": "• Vary polynomial degree and regularization using training/validation splits.\n• Plot learning curves; compare L1, L2 and ElasticNet on correlated synthetic features.\n• Save eval/bias_variance.csv; justify a model without using test scores."
            }
          ]
        },
        {
          "id": "mlc8",
          "day": 8,
          "title": "Feature preparation pipeline",
          "topics": [
            "Imputation",
            "encoding",
            "scaling",
            "ColumnTransformer"
          ],
          "tasks": [
            {
              "id": "learn",
              "type": "paper",
              "label": "Core lesson",
              "url": "https://scikit-learn.org/stable/modules/compose.html",
              "description": "Scikit-learn: Pipeline and ColumnTransformer examples."
            },
            {
              "id": "build",
              "type": "hands_on",
              "label": "Build & verify",
              "description": "• Create a preprocessing pipeline with numeric imputation/scaling and categorical one-hot encoding.\n• Fit only on training folds; handle unknown categories; add a schema validation test.\n• Save src/pipeline.py; prove predictions work on unseen categories."
            }
          ]
        }
      ]
    },
    {
      "id": "mlc-p3",
      "title": "Week 3 — Classical algorithms and features (10–13 hours)",
      "days": [
        {
          "id": "mlc9",
          "day": 9,
          "title": "KNN and Naive Bayes",
          "topics": [
            "Distance metrics",
            "conditional independence"
          ],
          "tasks": [
            {
              "id": "learn",
              "type": "video",
              "label": "Core lesson",
              "url": "https://youtube.com/playlist?list=PLKnIA16_Rmvbr7zKYQuBfsVkjoLcJgxHH",
              "description": "CampusX: KNN and Naive Bayes lessons only."
            },
            {
              "id": "build",
              "type": "hands_on",
              "label": "Build & verify",
              "description": "• Compare KNN with and without scaling; implement a small distance calculation.\n• Fit a suitable Naive Bayes model on compatible features; explain its assumptions.\n• Record cross-validation results and runtime; avoid comparing incompatible preprocessing."
            }
          ]
        },
        {
          "id": "mlc10",
          "day": 10,
          "title": "Support vector machines",
          "topics": [
            "Margin",
            "kernels",
            "C and gamma"
          ],
          "tasks": [
            {
              "id": "learn",
              "type": "paper",
              "label": "Core lesson",
              "url": "https://scikit-learn.org/stable/modules/svm.html",
              "description": "Scikit-learn: classification and kernel overview."
            },
            {
              "id": "build",
              "type": "hands_on",
              "label": "Build & verify",
              "description": "• Fit linear and RBF SVMs inside a scaling pipeline on a bounded dataset.\n• Plot a 2D toy decision boundary and vary C/gamma on validation folds.\n• Save eval/svm.csv; explain accuracy versus runtime."
            }
          ]
        },
        {
          "id": "mlc11",
          "day": 11,
          "title": "Decision trees",
          "topics": [
            "Entropy",
            "Gini",
            "depth",
            "pruning"
          ],
          "tasks": [
            {
              "id": "learn",
              "type": "video",
              "label": "Core lesson",
              "url": "https://www.youtube.com/playlist?list=PLblh5JKOoLUICTaGLRoHQDuF_7q2GfuJF",
              "description": "StatQuest: decision trees and Gini impurity."
            },
            {
              "id": "build",
              "type": "hands_on",
              "label": "Build & verify",
              "description": "• Calculate one split impurity by hand; fit a tree and vary maximum depth.\n• Compare train and validation errors with the logistic baseline.\n• Save models/tree.py; explain pruning and why feature importance can mislead."
            }
          ]
        },
        {
          "id": "mlc12",
          "day": 12,
          "title": "Feature engineering and selection",
          "topics": [
            "Interaction features",
            "domain features",
            "selection"
          ],
          "tasks": [
            {
              "id": "learn",
              "type": "paper",
              "label": "Core lesson",
              "url": "https://scikit-learn.org/stable/modules/feature_selection.html",
              "description": "Scikit-learn: univariate selection and model-based selection."
            },
            {
              "id": "build",
              "type": "hands_on",
              "label": "Build & verify",
              "description": "• Build features using only data available at prediction time; document lineage.\n• Compare a small set of features with a fold-fitted selector; do not select using test data.\n• Save src/features.py and a test for target leakage."
            }
          ]
        }
      ]
    },
    {
      "id": "mlc-p4",
      "title": "Week 4 — Evaluation and responsible ML (10–13 hours)",
      "days": [
        {
          "id": "mlc13",
          "day": 13,
          "title": "Classification metrics and imbalance",
          "topics": [
            "Confusion matrix",
            "PR-AUC",
            "ROC-AUC",
            "F1",
            "resampling"
          ],
          "tasks": [
            {
              "id": "learn",
              "type": "paper",
              "label": "Core lesson",
              "url": "https://scikit-learn.org/stable/modules/model_evaluation.html",
              "description": "Scikit-learn: classification metrics; use precision-recall for rare positives."
            },
            {
              "id": "build",
              "type": "hands_on",
              "label": "Build & verify",
              "description": "• Compute confusion matrix and F1 by hand on a toy example; compare to sklearn.\n• Try class weights and optionally training-fold-only resampling; plot PR and ROC curves.\n• Save eval/classification.csv with prevalence, metrics and split definition."
            }
          ]
        },
        {
          "id": "mlc14",
          "day": 14,
          "title": "Cross-validation and regression metrics",
          "topics": [
            "KFold",
            "GroupKFold",
            "TimeSeriesSplit",
            "MAE",
            "RMSE",
            "R2"
          ],
          "tasks": [
            {
              "id": "learn",
              "type": "paper",
              "label": "Core lesson",
              "url": "https://scikit-learn.org/stable/modules/cross_validation.html",
              "description": "Scikit-learn: cross-validation iterators and grouped/time-series data."
            },
            {
              "id": "build",
              "type": "hands_on",
              "label": "Build & verify",
              "description": "• Compare appropriate split strategies on synthetic repeated customers and dated records.\n• Evaluate a regression baseline; explain R2 and adjusted R2 limits; reserve test data.\n• Save eval/splits.md with evidence that groups or future rows do not leak."
            }
          ]
        },
        {
          "id": "mlc15",
          "day": 15,
          "title": "Calibration and thresholds",
          "topics": [
            "Brier score",
            "reliability curve",
            "decision cost"
          ],
          "tasks": [
            {
              "id": "learn",
              "type": "paper",
              "label": "Core lesson",
              "url": "https://scikit-learn.org/stable/modules/calibration.html",
              "description": "Scikit-learn: probability calibration and reliability diagrams."
            },
            {
              "id": "build",
              "type": "hands_on",
              "label": "Build & verify",
              "description": "• Plot validation calibration; compare Brier scores before and after fold-based calibration.\n• Choose a threshold on validation data using a stated false-positive/negative cost.\n• Save eval/thresholds.csv; freeze the threshold before final test."
            }
          ]
        },
        {
          "id": "mlc16",
          "day": 16,
          "title": "Responsible evaluation and debugging",
          "topics": [
            "Fairness",
            "subgroup metrics",
            "leakage",
            "privacy"
          ],
          "tasks": [
            {
              "id": "learn",
              "type": "paper",
              "label": "Core lesson",
              "url": "https://developers.google.com/machine-learning/crash-course/fairness",
              "description": "Google ML Crash Course: fairness concepts."
            },
            {
              "id": "build",
              "type": "hands_on",
              "label": "Build & verify",
              "description": "• Create synthetic subgroup labels; compare error rates and sample counts with uncertainty.\n• Demonstrate one leakage bug and repair it; add tests for data schema and no target proxies.\n• Save eval/model_card.md; report limitations and avoid personal data."
            }
          ]
        }
      ]
    },
    {
      "id": "mlc-p5",
      "title": "Week 5 — Ensembles, tuning and explainability (10–13 hours)",
      "days": [
        {
          "id": "mlc17",
          "day": 17,
          "title": "Bagging and Random Forest",
          "topics": [
            "Bootstrap",
            "variance reduction",
            "OOB"
          ],
          "tasks": [
            {
              "id": "learn",
              "type": "video",
              "label": "Core lesson",
              "url": "https://www.youtube.com/playlist?list=PLblh5JKOoLUICTaGLRoHQDuF_7q2GfuJF",
              "description": "StatQuest: random forests and bagging."
            },
            {
              "id": "build",
              "type": "hands_on",
              "label": "Build & verify",
              "description": "• Implement bootstrap sampling and fit several shallow trees; compare with random forest.\n• Use identical validation splits and report variance, runtime and metric differences.\n• Save models/forest.py; keep the baseline if stronger."
            }
          ]
        },
        {
          "id": "mlc18",
          "day": 18,
          "title": "Boosting models",
          "topics": [
            "Gradient boosting",
            "XGBoost",
            "LightGBM",
            "CatBoost"
          ],
          "tasks": [
            {
              "id": "learn",
              "type": "paper",
              "label": "Core lesson",
              "url": "https://xgboost.readthedocs.io/en/stable/tutorials/model.html",
              "description": "XGBoost: introduction to boosted trees; compare other libraries conceptually."
            },
            {
              "id": "build",
              "type": "hands_on",
              "label": "Build & verify",
              "description": "• Fit one gradient boosting model and compare with random forest using identical folds.\n• Explain residual fitting, learning rate and early stopping; log budget and results.\n• Save eval/boosting.csv; full depth implements additional libraries."
            }
          ]
        },
        {
          "id": "mlc19",
          "day": 19,
          "title": "Hyperparameter tuning",
          "topics": [
            "Grid/random search",
            "Optuna",
            "equal budgets"
          ],
          "tasks": [
            {
              "id": "learn",
              "type": "paper",
              "label": "Core lesson",
              "url": "https://optuna.readthedocs.io/en/stable/tutorial/index.html",
              "description": "Optuna: first optimization tutorial."
            },
            {
              "id": "build",
              "type": "hands_on",
              "label": "Build & verify",
              "description": "• Run a small RandomizedSearchCV and an Optuna study with equal trial limits.\n• Keep preprocessing inside folds; log parameters, scores and elapsed time.\n• Save eval/optuna_results.json; select using validation only."
            }
          ]
        },
        {
          "id": "mlc20",
          "day": 20,
          "title": "Interpretability and model selection",
          "topics": [
            "SHAP",
            "permutation importance",
            "stacking concept"
          ],
          "tasks": [
            {
              "id": "learn",
              "type": "paper",
              "label": "Core lesson",
              "url": "https://shap.readthedocs.io/en/latest/",
              "description": "SHAP: introductory tabular model example."
            },
            {
              "id": "build",
              "type": "hands_on",
              "label": "Build & verify",
              "description": "• Explain several validation predictions with SHAP; compare permutation importance.\n• Discuss correlation and why attribution is not causal; select a model using quality, cost and complexity.\n• Save eval/shap_report.html and model selection notes."
            }
          ]
        }
      ]
    },
    {
      "id": "mlc-p6",
      "title": "Week 6 — Unsupervised learning, recommenders and RL (10–13 hours)",
      "days": [
        {
          "id": "mlc21",
          "day": 21,
          "title": "PCA and clustering",
          "topics": [
            "Variance",
            "K-means",
            "silhouette",
            "GMM overview"
          ],
          "tasks": [
            {
              "id": "learn",
              "type": "paper",
              "label": "Core lesson",
              "url": "https://scikit-learn.org/stable/modules/decomposition.html",
              "description": "Scikit-learn: PCA; use clustering documentation for K-means."
            },
            {
              "id": "build",
              "type": "hands_on",
              "label": "Build & verify",
              "description": "• Scale training data, fit PCA and plot explained variance; cluster customers without target labels.\n• Compare silhouette scores across k; describe limits of interpreting clusters.\n• Save models/segmentation.py and a cluster profile."
            }
          ]
        },
        {
          "id": "mlc22",
          "day": 22,
          "title": "Anomaly detection",
          "topics": [
            "Isolation Forest",
            "outliers",
            "DBSCAN concepts"
          ],
          "tasks": [
            {
              "id": "learn",
              "type": "paper",
              "label": "Core lesson",
              "url": "https://scikit-learn.org/stable/modules/outlier_detection.html",
              "description": "Scikit-learn: novelty versus outlier detection."
            },
            {
              "id": "build",
              "type": "hands_on",
              "label": "Build & verify",
              "description": "• Inject synthetic anomalies into a separate toy dataset; fit an Isolation Forest.\n• Choose an alert threshold using validation examples; report false alarms.\n• Save eval/anomaly.csv; avoid treating every anomaly as fraud."
            }
          ]
        },
        {
          "id": "mlc23",
          "day": 23,
          "title": "Recommender systems",
          "topics": [
            "Content similarity",
            "collaborative filtering",
            "ranking metrics"
          ],
          "tasks": [
            {
              "id": "learn",
              "type": "paper",
              "label": "Core lesson",
              "url": "https://developers.google.com/machine-learning/recommendation",
              "description": "Google: recommendation systems introduction and candidate generation."
            },
            {
              "id": "build",
              "type": "hands_on",
              "label": "Build & verify",
              "description": "• Create a small item catalog and content-based recommender; compare popularity baseline.\n• Use held-out interactions to compute Recall@K and NDCG@K; discuss cold start.\n• Save models/recommend.py; matrix factorization is in full depth."
            }
          ]
        },
        {
          "id": "mlc24",
          "day": 24,
          "title": "Reinforcement learning introduction",
          "topics": [
            "MDP",
            "reward",
            "exploration",
            "tabular Q-learning"
          ],
          "tasks": [
            {
              "id": "learn",
              "type": "paper",
              "label": "Core lesson",
              "url": "https://huggingface.co/learn/deep-rl-course/unit2/introduction",
              "description": "Hugging Face Deep RL: Q-learning fundamentals."
            },
            {
              "id": "build",
              "type": "hands_on",
              "label": "Build & verify",
              "description": "• Define a grid-world MDP and implement epsilon-greedy tabular Q-learning or FrozenLake.\n• Compare reward over several seeds against random policy; separate training and evaluation.\n• Save labs/q_learning.py; DQN, REINFORCE and A2C remain full-depth labs."
            }
          ]
        }
      ]
    },
    {
      "id": "mlc-p7",
      "title": "Week 7 — Forecasting, NLP, SQL and tracking (10–13 hours)",
      "days": [
        {
          "id": "mlc25",
          "day": 25,
          "title": "Time series forecasting",
          "topics": [
            "Chronological splits",
            "lags",
            "naive baseline",
            "ARIMA overview"
          ],
          "tasks": [
            {
              "id": "learn",
              "type": "paper",
              "label": "Core lesson",
              "url": "https://otexts.com/fpp3/",
              "description": "Forecasting: Principles and Practice: time-series cross-validation and benchmark methods."
            },
            {
              "id": "build",
              "type": "hands_on",
              "label": "Build & verify",
              "description": "• Use a dated sales series; build naive and lag-based forecasts without future information.\n• Evaluate rolling-origin MAE/RMSE; discuss MAPE at zero and prediction intervals.\n• Save eval/forecast.csv; ARIMA comparison is a full-depth lab."
            }
          ]
        },
        {
          "id": "mlc26",
          "day": 26,
          "title": "Classical NLP",
          "topics": [
            "Bag of words",
            "TF-IDF",
            "text classification"
          ],
          "tasks": [
            {
              "id": "learn",
              "type": "paper",
              "label": "Core lesson",
              "url": "https://scikit-learn.org/stable/tutorial/text_analytics/working_with_text_data.html",
              "description": "Scikit-learn: text feature extraction and pipeline."
            },
            {
              "id": "build",
              "type": "hands_on",
              "label": "Build & verify",
              "description": "• Train a TF-IDF plus logistic regression pipeline on public text data.\n• Fit vocabulary on training folds only; compare against majority-class baseline.\n• Save models/text_classifier.py and error examples."
            }
          ]
        },
        {
          "id": "mlc27",
          "day": 27,
          "title": "SQL and feature data",
          "topics": [
            "Joins",
            "window functions",
            "point-in-time features"
          ],
          "tasks": [
            {
              "id": "learn",
              "type": "paper",
              "label": "Core lesson",
              "url": "https://www.kaggle.com/learn/intro-to-sql",
              "description": "Kaggle: select, joins and aggregations; supplement with window-function examples."
            },
            {
              "id": "build",
              "type": "hands_on",
              "label": "Build & verify",
              "description": "• Create synthetic customers and transactions tables; generate aggregate and lag features in SQL.\n• Enforce timestamp cutoff per prediction row; verify a future transaction is excluded.\n• Save data/features.sql and a reproducible extraction script."
            }
          ]
        },
        {
          "id": "mlc28",
          "day": 28,
          "title": "Experiment tracking and reproducibility",
          "topics": [
            "MLflow",
            "configuration",
            "versioned splits"
          ],
          "tasks": [
            {
              "id": "learn",
              "type": "paper",
              "label": "Core lesson",
              "url": "https://mlflow.org/docs/latest/ml/tracking/",
              "description": "MLflow tracking: local runs, parameters, metrics and artifacts."
            },
            {
              "id": "build",
              "type": "hands_on",
              "label": "Build & verify",
              "description": "• Track at least three prior experiments locally; store seed, split hash, model config and metrics.\n• Pin dependencies and document data generation/download; reload the selected model from a trusted artifact.\n• Save training config and a results table; never load untrusted pickle files."
            }
          ]
        }
      ]
    },
    {
      "id": "mlc-p8",
      "title": "Week 8 — Deployment and capstone (10–13 hours)",
      "days": [
        {
          "id": "mlc29",
          "day": 29,
          "title": "Prediction API",
          "topics": [
            "FastAPI",
            "validation",
            "serialization",
            "health"
          ],
          "tasks": [
            {
              "id": "learn",
              "type": "paper",
              "label": "Core lesson",
              "url": "https://fastapi.tiangolo.com/tutorial/",
              "description": "FastAPI: request bodies and testing."
            },
            {
              "id": "build",
              "type": "hands_on",
              "label": "Build & verify",
              "description": "• Expose /predict and /health for the chosen classification pipeline; validate schema and errors.\n• Write endpoint tests for invalid input and missing fields; avoid logging sensitive payloads.\n• Save app/main.py and tests/test_api.py."
            }
          ]
        },
        {
          "id": "mlc30",
          "day": 30,
          "title": "Container and CI",
          "topics": [
            "Docker",
            "pytest",
            "dependencies"
          ],
          "tasks": [
            {
              "id": "learn",
              "type": "paper",
              "label": "Core lesson",
              "url": "https://fastapi.tiangolo.com/deployment/docker/",
              "description": "FastAPI: build a container; use pytest for offline checks."
            },
            {
              "id": "build",
              "type": "hands_on",
              "label": "Build & verify",
              "description": "• Containerize the API with pinned dependencies and no secrets; run locally.\n• Add CI tests for preprocessing and inference; check clean setup and health endpoint.\n• Save Dockerfile and .github/workflows/test.yml; paid hosting is not required."
            }
          ]
        },
        {
          "id": "mlc31",
          "day": 31,
          "title": "Monitoring and system design",
          "topics": [
            "Drift",
            "latency",
            "retraining",
            "security"
          ],
          "tasks": [
            {
              "id": "learn",
              "type": "paper",
              "label": "Core lesson",
              "url": "https://madewithml.com/",
              "description": "Made With ML: monitoring and system design sections."
            },
            {
              "id": "build",
              "type": "hands_on",
              "label": "Build & verify",
              "description": "• Simulate a shifted batch; compare feature and outcome distributions with appropriate metrics.\n• Log latency/error rates without private data; define alert, retraining and rollback criteria.\n• Save notes/system_design.md; distinguish data drift from concept drift."
            }
          ]
        },
        {
          "id": "mlc32",
          "day": 32,
          "title": "Capstone and interview readiness",
          "topics": [
            "Final test",
            "demo",
            "documentation",
            "architecture"
          ],
          "tasks": [
            {
              "id": "learn",
              "type": "paper",
              "label": "Core lesson",
              "url": "https://developers.google.com/machine-learning/guides/rules-of-ml",
              "description": "Google Rules of ML: baselines and production practices."
            },
            {
              "id": "build",
              "type": "hands_on",
              "label": "Build & verify",
              "description": "• Evaluate the frozen pipeline once on held-out test data; report sample count, uncertainty and subgroup limits.\n• Show API/demo, reproducible setup, model card, architecture and results; answer why each design was chosen.\n• Save README.md and final report; extend into original forecasting and SQL projects in full depth."
            }
          ]
        }
      ]
    }
  ],
  "resources": {
    "sourceGuide": [
      {
        "label": "Readiness, Python and reproducibility",
        "url": "https://www.kaggle.com/learn/python",
        "description": "Kaggle Python: functions, lists and errors; then practise with NumPy and Pandas."
      },
      {
        "label": "Math for ML",
        "url": "https://www.3blue1brown.com/topics/linear-algebra",
        "description": "3Blue1Brown: vectors, matrix multiplication and dot products."
      },
      {
        "label": "Statistics and probability",
        "url": "https://www.youtube.com/playlist?list=PLblh5JKOoLUK0FLuzwntyYI10UQFUhsY9",
        "description": "StatQuest: mean, variance, distributions and Bayes theorem."
      },
      {
        "label": "EDA and data splits",
        "url": "https://scikit-learn.org/stable/common_pitfalls.html",
        "description": "Scikit-learn: inconsistent preprocessing and data leakage."
      },
      {
        "label": "Linear regression",
        "url": "https://www.coursera.org/learn/machine-learning",
        "description": "Andrew Ng: linear regression and cost function lessons."
      },
      {
        "label": "Logistic regression",
        "url": "https://www.coursera.org/learn/machine-learning",
        "description": "Andrew Ng: classification and logistic regression sections."
      },
      {
        "label": "Regularization and bias-variance",
        "url": "https://www.youtube.com/playlist?list=PLblh5JKOoLUICTaGLRoHQDuF_7q2GfuJF",
        "description": "StatQuest: bias and variance, ridge and lasso."
      },
      {
        "label": "Feature preparation pipeline",
        "url": "https://scikit-learn.org/stable/modules/compose.html",
        "description": "Scikit-learn: Pipeline and ColumnTransformer examples."
      },
      {
        "label": "KNN and Naive Bayes",
        "url": "https://youtube.com/playlist?list=PLKnIA16_Rmvbr7zKYQuBfsVkjoLcJgxHH",
        "description": "CampusX: KNN and Naive Bayes lessons only."
      },
      {
        "label": "Support vector machines",
        "url": "https://scikit-learn.org/stable/modules/svm.html",
        "description": "Scikit-learn: classification and kernel overview."
      },
      {
        "label": "Decision trees",
        "url": "https://www.youtube.com/playlist?list=PLblh5JKOoLUICTaGLRoHQDuF_7q2GfuJF",
        "description": "StatQuest: decision trees and Gini impurity."
      },
      {
        "label": "Feature engineering and selection",
        "url": "https://scikit-learn.org/stable/modules/feature_selection.html",
        "description": "Scikit-learn: univariate selection and model-based selection."
      },
      {
        "label": "Classification metrics and imbalance",
        "url": "https://scikit-learn.org/stable/modules/model_evaluation.html",
        "description": "Scikit-learn: classification metrics; use precision-recall for rare positives."
      },
      {
        "label": "Cross-validation and regression metrics",
        "url": "https://scikit-learn.org/stable/modules/cross_validation.html",
        "description": "Scikit-learn: cross-validation iterators and grouped/time-series data."
      },
      {
        "label": "Calibration and thresholds",
        "url": "https://scikit-learn.org/stable/modules/calibration.html",
        "description": "Scikit-learn: probability calibration and reliability diagrams."
      },
      {
        "label": "Responsible evaluation and debugging",
        "url": "https://developers.google.com/machine-learning/crash-course/fairness",
        "description": "Google ML Crash Course: fairness concepts."
      },
      {
        "label": "Bagging and Random Forest",
        "url": "https://www.youtube.com/playlist?list=PLblh5JKOoLUICTaGLRoHQDuF_7q2GfuJF",
        "description": "StatQuest: random forests and bagging."
      },
      {
        "label": "Boosting models",
        "url": "https://xgboost.readthedocs.io/en/stable/tutorials/model.html",
        "description": "XGBoost: introduction to boosted trees; compare other libraries conceptually."
      },
      {
        "label": "Hyperparameter tuning",
        "url": "https://optuna.readthedocs.io/en/stable/tutorial/index.html",
        "description": "Optuna: first optimization tutorial."
      },
      {
        "label": "Interpretability and model selection",
        "url": "https://shap.readthedocs.io/en/latest/",
        "description": "SHAP: introductory tabular model example."
      },
      {
        "label": "PCA and clustering",
        "url": "https://scikit-learn.org/stable/modules/decomposition.html",
        "description": "Scikit-learn: PCA; use clustering documentation for K-means."
      },
      {
        "label": "Anomaly detection",
        "url": "https://scikit-learn.org/stable/modules/outlier_detection.html",
        "description": "Scikit-learn: novelty versus outlier detection."
      },
      {
        "label": "Recommender systems",
        "url": "https://developers.google.com/machine-learning/recommendation",
        "description": "Google: recommendation systems introduction and candidate generation."
      },
      {
        "label": "Reinforcement learning introduction",
        "url": "https://huggingface.co/learn/deep-rl-course/unit2/introduction",
        "description": "Hugging Face Deep RL: Q-learning fundamentals."
      },
      {
        "label": "Time series forecasting",
        "url": "https://otexts.com/fpp3/",
        "description": "Forecasting: Principles and Practice: time-series cross-validation and benchmark methods."
      },
      {
        "label": "Classical NLP",
        "url": "https://scikit-learn.org/stable/tutorial/text_analytics/working_with_text_data.html",
        "description": "Scikit-learn: text feature extraction and pipeline."
      },
      {
        "label": "SQL and feature data",
        "url": "https://www.kaggle.com/learn/intro-to-sql",
        "description": "Kaggle: select, joins and aggregations; supplement with window-function examples."
      },
      {
        "label": "Experiment tracking and reproducibility",
        "url": "https://mlflow.org/docs/latest/ml/tracking/",
        "description": "MLflow tracking: local runs, parameters, metrics and artifacts."
      },
      {
        "label": "Prediction API",
        "url": "https://fastapi.tiangolo.com/tutorial/",
        "description": "FastAPI: request bodies and testing."
      },
      {
        "label": "Container and CI",
        "url": "https://fastapi.tiangolo.com/deployment/docker/",
        "description": "FastAPI: build a container; use pytest for offline checks."
      },
      {
        "label": "Monitoring and system design",
        "url": "https://madewithml.com/",
        "description": "Made With ML: monitoring and system design sections."
      },
      {
        "label": "Capstone and interview readiness",
        "url": "https://developers.google.com/machine-learning/guides/rules-of-ml",
        "description": "Google Rules of ML: baselines and production practices."
      }
    ],
    "jdCoverage": [
      {
        "requirement": "Original Day 1: Consolidate Andrew Ng Course 1+2 + CampusX 100 Days of ML (Algorithms) — Linear/Logistic Regression, Neural Networks (TF), Decision Trees, Bias-Variance",
        "coveredOn": "Core bridge S4–8; Full Depth D1"
      },
      {
        "requirement": "Original Day 2: Descriptive Statistics and Probability Distributions — Mean/Variance, Normal Distribution, Central Limit Theorem",
        "coveredOn": "Core bridge S3; Full Depth D2"
      },
      {
        "requirement": "Original Day 3: Hypothesis Testing and p-values — t-test, Chi-Square, Type I/II Error",
        "coveredOn": "Core bridge S3; Full Depth D3"
      },
      {
        "requirement": "Original Day 4: Correlation, Covariance, A/B Testing, and Variance Reduction (CUPED) — Pearson Correlation, A/B Testing, CUPED, Minimum Detectable Effect",
        "coveredOn": "Core bridge S3; Full Depth D4"
      },
      {
        "requirement": "Original Day 5: Probability for ML: Bayes' Theorem, MLE, and Distributions — Bayes Theorem, MLE, Cross-Entropy = MLE",
        "coveredOn": "Core bridge S3; Full Depth D5"
      },
      {
        "requirement": "Original Day 6: EDA Workflow and Data Visualisation — df.info()/describe(), Univariate Analysis, Outlier Detection",
        "coveredOn": "Core bridge S4; Full Depth D6"
      },
      {
        "requirement": "Original Day 7: Bivariate/Multivariate Analysis and Data Cleaning — Scatter Plots, KNNImputer, IQR Capping",
        "coveredOn": "Core bridge S4; Full Depth D7"
      },
      {
        "requirement": "Original Day 8: Feature Engineering Part 1: Encoding and Scaling — OHE, Target Encoding, StandardScaler, ColumnTransformer",
        "coveredOn": "Core bridge S8; Full Depth D8"
      },
      {
        "requirement": "Original Day 9: Feature Engineering Part 2: Creating New Features — Date-Time Features, Polynomial Features, Binning",
        "coveredOn": "Core bridge S12; Full Depth D9"
      },
      {
        "requirement": "Original Day 10: Feature Selection — Filter Methods, RFE (Wrapper), Lasso (Embedded)",
        "coveredOn": "Core bridge S12; Full Depth D10"
      },
      {
        "requirement": "Original Day 11: Recommender Systems: Content-Based, Collaborative Filtering, Matrix Factorisation — Content-Based, Item-Based CF, Matrix Factorisation, Cold Start",
        "coveredOn": "Core bridge S23; Full Depth D11"
      },
      {
        "requirement": "Original Day 12: Reinforcement Learning: MDPs, Q-Learning, DQN, Policy Gradient, Actor-Critic — MDP, Q-Learning, DQN, REINFORCE, Actor-Critic",
        "coveredOn": "Core bridge S24; Full Depth D12"
      },
      {
        "requirement": "Original Day 13: Classification Metrics and Imbalanced Data — Precision/Recall/F1, ROC/AUC, SMOTE, PR-AUC",
        "coveredOn": "Core bridge S13–15; Full Depth D13"
      },
      {
        "requirement": "Original Day 14: Regression Metrics, Cross-Validation, LOOCV, and ElasticNet — MAE/MSE/RMSE/R², k-Fold CV, LOOCV, ElasticNet",
        "coveredOn": "Core bridge S14; Full Depth D14"
      },
      {
        "requirement": "Original Day 15: Bias-Variance Deep Dive, Data Leakage, Model Debugging — Bias-Variance Curve, Data Leakage, Target Leakage",
        "coveredOn": "Core bridge S7–16; Full Depth D15"
      },
      {
        "requirement": "Original Day 16: Bagging vs Boosting: Random Forest and Gradient Boosting from Scratch — Bagging, Boosting, AdaBoost",
        "coveredOn": "Core bridge S17–18; Full Depth D16"
      },
      {
        "requirement": "Original Day 17: XGBoost, LightGBM, and CatBoost in Practice — XGBoost, LightGBM, CatBoost",
        "coveredOn": "Core bridge S18; Full Depth D17"
      },
      {
        "requirement": "Original Day 18: PCA and Dimensionality Reduction — PCA from Scratch, Explained Variance, t-SNE",
        "coveredOn": "Core bridge S21; Full Depth D18"
      },
      {
        "requirement": "Original Day 19: Clustering Consolidation, Silhouette, GMM, and Anomaly Detection — K-Means from Scratch, Silhouette Score, GMM, Isolation Forest",
        "coveredOn": "Core bridge S21–22; Full Depth D19"
      },
      {
        "requirement": "Original Day 20: Hyperparameter Tuning: GridSearch, RandomSearch, Optuna — GridSearchCV, RandomizedSearchCV, Optuna Bayesian",
        "coveredOn": "Core bridge S19; Full Depth D20"
      },
      {
        "requirement": "Original Day 21: Model Interpretability: SHAP and LIME — SHAP TreeExplainer, Permutation Importance, PDP, LIME",
        "coveredOn": "Core bridge S20; Full Depth D21"
      },
      {
        "requirement": "Original Day 22: Ensemble/Stacking and Model Selection Strategy — StackingClassifier, Full Pipeline + GridSearchCV",
        "coveredOn": "Core bridge S20; Full Depth D22"
      },
      {
        "requirement": "Original Day 23: Time Series Fundamentals: Decomposition and Stationarity — Trend/Seasonality/Residual, ADF Test, Lag Features",
        "coveredOn": "Core bridge S25; Full Depth D23"
      },
      {
        "requirement": "Original Day 24: Forecasting Models: ARIMA and Tree-Based Approaches — ARIMA, ACF/PACF, XGBoost Forecasting",
        "coveredOn": "Core bridge S25; Full Depth D24"
      },
      {
        "requirement": "Original Day 25: Text Classification with Classical ML — Tokenization, TF-IDF, Naive Bayes",
        "coveredOn": "Core bridge S26; Full Depth D25"
      },
      {
        "requirement": "Original Day 26: Git and Project Structure for ML — src/ Structure, pytest Unit Tests",
        "coveredOn": "Core bridge S1–29; Full Depth D26"
      },
      {
        "requirement": "Original Day 27: Experiment Tracking with MLflow — log_param(), log_metric(), Model Registry",
        "coveredOn": "Core bridge S28; Full Depth D27"
      },
      {
        "requirement": "Original Day 28: Model Serialisation and Building a Prediction API — joblib.dump(), FastAPI /predict, Pydantic Validation",
        "coveredOn": "Core bridge S29; Full Depth D28"
      },
      {
        "requirement": "Original Day 29: Docker for ML Model Deployment — Dockerfile, docker build/run, .dockerignore",
        "coveredOn": "Core bridge S30; Full Depth D29"
      },
      {
        "requirement": "Original Day 30: Quick Demos with Streamlit/Gradio and Model Monitoring — Streamlit App, Data Drift, KS Test",
        "coveredOn": "Core bridge S31; Full Depth D30"
      },
      {
        "requirement": "Original Day 31: ML System Design Fundamentals — Problem Framing, Offline/Online Eval, Deployment, Monitoring",
        "coveredOn": "Core bridge S31–32; Full Depth D31"
      },
      {
        "requirement": "Original Day 32: Portfolio Project 1: End-to-End Classification — Full EDA, 3-Model Comparison, SHAP + MLflow + FastAPI + Docker",
        "coveredOn": "Core bridge S29–32; Full Depth D32"
      },
      {
        "requirement": "Original Day 33: Portfolio Project 2: Time Series Forecasting — Decomposition, ARIMA + XGBoost, Streamlit Dashboard",
        "coveredOn": "Core bridge S25; Full Depth D33"
      },
      {
        "requirement": "Original Day 34: Portfolio Project 3: SQL + Feature Store Simulation — Relational Schema, SQL Feature Extraction, SQL → Pandas → ML",
        "coveredOn": "Core bridge S27; Full Depth D34"
      },
      {
        "requirement": "Original Day 35: Resume, GitHub Polish, and Mock Interview Prep — README Polish, 15 Interview Questions, GitHub Checklist",
        "coveredOn": "Core bridge S32; Full Depth D35"
      },
      {
        "requirement": "Original Day 36: Unix/Linux Fundamentals — Navigation, Permissions, Process Management",
        "coveredOn": "Core bridge S1; Full Depth D36"
      },
      {
        "requirement": "Original Day 37: Go Fundamentals (Second Language) — Variables/Structs, Goroutines, Go vs Python",
        "coveredOn": "Core bridge S29; Full Depth D37"
      },
      {
        "requirement": "Original Day 38: Database Design: Normalization, Indexing, and Schema Design — 1NF/2NF/3NF, B-Tree Indexes, EXPLAIN",
        "coveredOn": "Core bridge S27; Full Depth D38"
      },
      {
        "requirement": "Original Day 39: Debugging, Profiling, and Logs Across Services — cProfile, Structured Logging, pdb",
        "coveredOn": "Core bridge S31; Full Depth D39"
      },
      {
        "requirement": "Original Day 40: Distributed Tracing and Observability with Grafana + Prometheus — Prometheus, Grafana, OpenTelemetry, Jaeger",
        "coveredOn": "Core bridge S31; Full Depth D40"
      },
      {
        "requirement": "Original Day 41: Testing Discipline: Unit Tests, Mocking, and TDD — pytest Fixtures, Mocking, TDD",
        "coveredOn": "Core bridge S30; Full Depth D41"
      },
      {
        "requirement": "Original Day 42: System Performance: Caching, Memory Leaks, and Latency — Redis Caching, tracemalloc, Memory Leaks",
        "coveredOn": "Core bridge S31; Full Depth D42"
      },
      {
        "requirement": "Original Day 43: Frontend Basics and Rendering Performance — React, Re-renders, React.memo()",
        "coveredOn": "Core bridge S29; Full Depth D43"
      },
      {
        "requirement": "Original Day 44: Kubernetes and Terraform for ML/Backend Deployment — kubectl, Deployment/Service, Terraform",
        "coveredOn": "Core bridge S30; Full Depth D44"
      },
      {
        "requirement": "Original Day 45: General System Design (Non-ML) and Phase 13 Synthesis — URL Shortener, Rate Limiter, System Design Doc",
        "coveredOn": "Core bridge S31–32; Full Depth D45"
      },
      {
        "requirement": "Original Day 46: Data and Feature Versioning: DVC and Feast — DVC, Feast Feature Store, Point-in-Time Correctness",
        "coveredOn": "Core bridge S27–28; Full Depth D46"
      },
      {
        "requirement": "Original Day 47: Workflow Orchestration with Apache Airflow — DAGs, PythonOperator, Scheduling",
        "coveredOn": "Core bridge S28–30; Full Depth D47"
      },
      {
        "requirement": "Original Day 48: Model Serving Frameworks and Managed Cloud ML Platforms — BentoML, SageMaker/Vertex AI",
        "coveredOn": "Core bridge S29–30; Full Depth D48"
      },
      {
        "requirement": "Original Day 49: Data Architecture: Medallion Architecture and Distributed Computing with Spark — Bronze/Silver/Gold, Star Schema vs OBT, PySpark, Data Skew",
        "coveredOn": "Core bridge S27; Full Depth D49"
      },
      {
        "requirement": "Original Day 50: Advanced Query Tuning and Cloud IAM / Zero-Trust Security — EXPLAIN, IAM Roles, Least Privilege",
        "coveredOn": "Core bridge S27–31; Full Depth D50"
      },
      {
        "requirement": "Original Day 51: Event Streaming with Apache Kafka — Kafka Producer/Consumer, Offset Tracking, Flink",
        "coveredOn": "Core bridge S27–31; Full Depth D51"
      },
      {
        "requirement": "Original Day 52: Self-Supervised and Semi-Supervised Learning — Pseudo-Labeling, Rotation Pretext Task, Contrastive Learning",
        "coveredOn": "Core bridge S16–22; Full Depth D52"
      },
      {
        "requirement": "Original Day 53: NoSQL Databases and Columnar Data Formats (Parquet) — MongoDB, Aggregation Pipeline, Parquet Column Pruning",
        "coveredOn": "Core bridge S27; Full Depth D53"
      }
    ],
    "portfolioTitle": "Customer Intelligence System",
    "portfolioIntro": "Eight weeks, four sessions/week, 80–104 estimated active study hours plus prerequisite catch-up. Start with basic Python; no previous ML course is assumed. Complete the original Full Depth track for all original objectives; core bridges are preparation, not equivalent implementation. December-only learners can target Weeks 1–4.",
    "portfolioBuildMap": [
      {
        "phase": "Week 1 — Foundations, statistics and leakage (10–13 hours)",
        "days": "Sessions 1–4",
        "whatGetsAdded": "EDA and data splits: Explore only training data and document schema, missingness, imbalance and a fixed test set."
      },
      {
        "phase": "Week 2 — Regression, regularization and pipelines (10–13 hours)",
        "days": "Sessions 5–8",
        "whatGetsAdded": "Feature preparation pipeline: Save src/pipeline.py; prove predictions work on unseen categories."
      },
      {
        "phase": "Week 3 — Classical algorithms and features (10–13 hours)",
        "days": "Sessions 9–12",
        "whatGetsAdded": "Feature engineering and selection: Save src/features.py and a test for target leakage."
      },
      {
        "phase": "Week 4 — Evaluation and responsible ML (10–13 hours)",
        "days": "Sessions 13–16",
        "whatGetsAdded": "Responsible evaluation and debugging: Save eval/model_card.md; report limitations and avoid personal data."
      },
      {
        "phase": "Week 5 — Ensembles, tuning and explainability (10–13 hours)",
        "days": "Sessions 17–20",
        "whatGetsAdded": "Interpretability and model selection: Save eval/shap_report.html and model selection notes."
      },
      {
        "phase": "Week 6 — Unsupervised learning, recommenders and RL (10–13 hours)",
        "days": "Sessions 21–24",
        "whatGetsAdded": "Reinforcement learning introduction: Save labs/q_learning.py; DQN, REINFORCE and A2C remain full-depth labs."
      },
      {
        "phase": "Week 7 — Forecasting, NLP, SQL and tracking (10–13 hours)",
        "days": "Sessions 25–28",
        "whatGetsAdded": "Experiment tracking and reproducibility: Save training config and a results table; never load untrusted pickle files."
      },
      {
        "phase": "Week 8 — Deployment and capstone (10–13 hours)",
        "days": "Sessions 29–32",
        "whatGetsAdded": "Capstone and interview readiness: Save README.md and final report; extend into original forecasting and SQL projects in full depth."
      }
    ],
    "portfolioSummary": [
      "One main capstone plus small focused labs. Use public or synthetic data, reproducible splits and budget limits.",
      "Reuse earlier code only if you can meet the original acceptance criteria; original day/task IDs and progress are unchanged.",
      "Full Depth preserves all original projects, specialized techniques and engineering tools. Local demonstrations are acceptable when paid hosting or compute is unavailable."
    ],
    "referenceMaterial": [
      {
        "label": "CampusX 100 Days of ML",
        "url": "https://youtube.com/playlist?list=PLKnIA16_Rmvbr7zKYQuBfsVkjoLcJgxHH",
        "description": "Video companion: select only matching algorithm, EDA and feature lessons."
      },
      {
        "label": "Andrew Ng ML Specialization",
        "url": "https://www.coursera.org/specializations/machine-learning-introduction",
        "description": "Foundation: supervised learning, advanced algorithms, unsupervised learning and recommenders."
      },
      {
        "label": "StatQuest",
        "url": "https://www.youtube.com/playlist?list=PLblh5JKOoLUICTaGLRoHQDuF_7q2GfuJF",
        "description": "Video reference for statistics and model intuition."
      },
      {
        "label": "Made With ML",
        "url": "https://madewithml.com/",
        "description": "Testing, reproducibility, serving and monitoring."
      }
    ],
    "mentalModel": "S = numbered core session; D = original full-depth day. Coverage bridges do not imply mastery. Complete original labs in order or demonstrate equivalent results."
  }
};

export default course;
